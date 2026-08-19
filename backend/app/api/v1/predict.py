from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.models.schema import (
    Student, AttendanceRecord, AcademicRecord, 
    BehaviourRecord, SocioEconomicSignal, RiskScore
)
from app.schemas.schemas import RiskScoreBase
from app.ml.pipeline import get_pipeline
from app.core.rule_engine import RuleEngine
from app.core.auth import get_current_user

router = APIRouter(prefix="/predict", tags=["Prediction & Explainability"])

def generate_student_prediction(student: Student, db: Session) -> RiskScore:
    attendance = db.query(AttendanceRecord).filter(AttendanceRecord.student_id == student.id).order_by(desc(AttendanceRecord.recorded_date)).first()
    academic = db.query(AcademicRecord).filter(AcademicRecord.student_id == student.id).order_by(desc(AcademicRecord.recorded_date)).first()
    behaviour = db.query(BehaviourRecord).filter(BehaviourRecord.student_id == student.id).order_by(desc(BehaviourRecord.recorded_date)).first()
    socio = db.query(SocioEconomicSignal).filter(SocioEconomicSignal.student_id == student.id).order_by(desc(SocioEconomicSignal.recorded_date)).first()

    raw_features = {
        "current_pct": attendance.current_pct if attendance else 75.0,
        "absence_streak": attendance.absence_streak if attendance else 0,
        "monday_pattern": attendance.monday_pattern if attendance else False,
        "semester_gpa": academic.semester_gpa if academic else 6.5,
        "internal_test_avg": academic.internal_test_avg if academic else 60.0,
        "backlog_count": academic.backlog_count if academic else 0,
        "lms_login_recency_days": behaviour.lms_login_recency_days if behaviour else 2,
        "assignment_late_pct": behaviour.assignment_late_pct if behaviour else 10.0,
        "library_visits_monthly": behaviour.library_visits_monthly if behaviour else 5,
        "remedial_attendance_pct": behaviour.remedial_attendance_pct if behaviour else 0.0,
        "family_income_bracket": student.family_income_bracket,
        "first_generation": student.first_generation,
        "fee_delay_streak": socio.fee_delay_streak if socio else 0,
        "commute_distance_km": socio.commute_distance_km if socio else 10.0
    }

    pipeline = get_pipeline()
    ml_result = pipeline.predict_student(raw_features)

    # Blend with Rule Engine for low confidence / cold-start
    blended = RuleEngine.blend_with_ml(
        ml_tier=ml_result["risk_tier"],
        ml_dp_score=ml_result["dp_score"],
        ml_confidence=ml_result["confidence"],
        attendance_pct=raw_features["current_pct"],
        backlog_count=raw_features["backlog_count"],
        semester_gpa=raw_features["semester_gpa"],
        fee_delay_streak=raw_features["fee_delay_streak"]
    )

    final_dp = blended["dp_score"]
    final_tier = blended["risk_tier"]
    engine_used = blended["engine_used"]
    final_explanation = blended["explanation"] or ml_result["explanation"]

    risk_obj = RiskScore(
        student_id=student.id,
        dp_score=final_dp,
        risk_tier=final_tier,
        explanation=final_explanation,
        engine_used=engine_used,
        confidence=ml_result["confidence"],
        attendance_dim=ml_result["attendance_dim"],
        academic_dim=ml_result["academic_dim"],
        behaviour_dim=ml_result["behaviour_dim"],
        socio_dim=ml_result["socio_dim"]
    )
    
    db.add(risk_obj)
    db.commit()
    db.refresh(risk_obj)
    return risk_obj

@router.post("/{student_id}", response_model=RiskScoreBase)
def predict_single_student(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    risk_obj = generate_student_prediction(student, db)
    return RiskScoreBase.model_validate(risk_obj)

@router.get("/batch", response_model=List[RiskScoreBase])
def predict_batch(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    students = db.query(Student).all()
    results = []
    
    for s in students:
        latest = db.query(RiskScore).filter(RiskScore.student_id == s.id).order_by(desc(RiskScore.created_at)).first()
        if not latest:
            latest = generate_student_prediction(s, db)
        results.append(RiskScoreBase.model_validate(latest))
        
    return results
