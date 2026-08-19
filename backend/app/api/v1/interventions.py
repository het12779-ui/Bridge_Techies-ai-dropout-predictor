from typing import List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.database import get_db
from app.models.schema import (
    Student, Intervention, RiskScore, AcademicRecord, 
    SocioEconomicSignal, BehaviourRecord
)
from app.schemas.schemas import (
    InterventionResponse, InterventionCreate, InterventionUpdate, 
    RecommendedAction
)
from app.core.interventions import InterventionEngine
from app.core.auth import get_current_user

router = APIRouter(prefix="/interventions", tags=["Interventions"])

@router.get("/recommend/{student_id}", response_model=List[RecommendedAction])
def get_recommended_interventions(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    latest_risk = db.query(RiskScore).filter(RiskScore.student_id == student.id).order_by(desc(RiskScore.created_at)).first()
    academic = db.query(AcademicRecord).filter(AcademicRecord.student_id == student.id).order_by(desc(AcademicRecord.recorded_date)).first()
    socio = db.query(SocioEconomicSignal).filter(SocioEconomicSignal.student_id == student.id).order_by(desc(SocioEconomicSignal.recorded_date)).first()
    behaviour = db.query(BehaviourRecord).filter(BehaviourRecord.student_id == student.id).order_by(desc(BehaviourRecord.recorded_date)).first()

    attendance_dim = latest_risk.attendance_dim if latest_risk else 75.0
    academic_dim = latest_risk.academic_dim if latest_risk else 70.0
    behaviour_dim = latest_risk.behaviour_dim if latest_risk else 80.0
    socio_dim = latest_risk.socio_dim if latest_risk else 75.0
    risk_tier = latest_risk.risk_tier if latest_risk else "Amber"
    backlogs = academic.backlog_count if academic else 0
    fee_delay = socio.fee_delay_streak if socio else 0
    lms_recency = behaviour.lms_login_recency_days if behaviour else 2

    recs = InterventionEngine.get_recommendations(
        attendance_dim=attendance_dim,
        academic_dim=academic_dim,
        behaviour_dim=behaviour_dim,
        socio_dim=socio_dim,
        risk_tier=risk_tier,
        backlogs=backlogs,
        fee_delay=fee_delay,
        lms_recency=lms_recency
    )
    return [RecommendedAction(**r) for r in recs]

@router.get("", response_model=List[InterventionResponse])
def list_interventions(
    status: str = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(Intervention)
    if status:
        query = query.filter(Intervention.status == status)
    
    records = query.order_by(desc(Intervention.created_at)).all()
    results = []
    
    for r in records:
        student = db.query(Student).filter(Student.id == r.student_id).first()
        results.append(InterventionResponse(
            id=r.id,
            student_id=r.student_id,
            intervention_type=r.intervention_type,
            assigned_mentor_id=r.assigned_mentor_id,
            status=r.status,
            notes=r.notes,
            created_at=r.created_at,
            resolved_at=r.resolved_at,
            student_name=student.name if student else "Unknown",
            student_roll=student.roll_number if student else ""
        ))
    return results

@router.post("", response_model=InterventionResponse)
def create_intervention(
    data: InterventionCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    student = db.query(Student).filter(Student.id == data.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    intervention = Intervention(
        student_id=data.student_id,
        intervention_type=data.intervention_type,
        assigned_mentor_id=data.assigned_mentor_id or current_user.get("user_id"),
        notes=data.notes,
        status=data.status or "contacted"
    )
    db.add(intervention)
    db.commit()
    db.refresh(intervention)

    return InterventionResponse(
        id=intervention.id,
        student_id=intervention.student_id,
        intervention_type=intervention.intervention_type,
        assigned_mentor_id=intervention.assigned_mentor_id,
        status=intervention.status,
        notes=intervention.notes,
        created_at=intervention.created_at,
        resolved_at=intervention.resolved_at,
        student_name=student.name,
        student_roll=student.roll_number
    )

@router.put("/{intervention_id}", response_model=InterventionResponse)
def update_intervention_status(
    intervention_id: str,
    data: InterventionUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    intervention = db.query(Intervention).filter(Intervention.id == intervention_id).first()
    if not intervention:
        raise HTTPException(status_code=404, detail="Intervention not found")

    if data.status:
        intervention.status = data.status
        if data.status.lower() == "resolved":
            intervention.resolved_at = datetime.utcnow()
    if data.notes:
        intervention.notes = data.notes

    db.commit()
    db.refresh(intervention)

    student = db.query(Student).filter(Student.id == intervention.student_id).first()
    return InterventionResponse(
        id=intervention.id,
        student_id=intervention.student_id,
        intervention_type=intervention.intervention_type,
        assigned_mentor_id=intervention.assigned_mentor_id,
        status=intervention.status,
        notes=intervention.notes,
        created_at=intervention.created_at,
        resolved_at=intervention.resolved_at,
        student_name=student.name if student else "Unknown",
        student_roll=student.roll_number if student else ""
    )
