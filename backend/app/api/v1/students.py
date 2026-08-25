from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from app.database import get_db
from app.models.schema import (
    Student, AttendanceRecord, AcademicRecord, 
    BehaviourRecord, SocioEconomicSignal, RiskScore
)
from app.schemas.schemas import (
    StudentListItem, StudentDetail, RiskScoreBase,
    AttendanceRecordBase, AcademicRecordBase, BehaviourRecordBase, SocioEconomicSignalBase
)
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Form
import bulk_upload_handler

router = APIRouter(prefix="/students", tags=["Students"])

@router.post("/bulk-upload")
async def bulk_upload_students_v1(
    file: UploadFile = File(...),
    stream: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    contents = await file.read()
    stream_val = stream or "General"
    return bulk_upload_handler.process_bulk_upload(stream_val, contents, db)

@router.get("", response_model=List[StudentListItem])
def list_students(
    department: Optional[str] = None,
    risk_tier: Optional[str] = None,
    batch_year: Optional[int] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(Student)
    
    if department:
        query = query.filter(Student.department == department)
    if batch_year:
        query = query.filter(Student.batch_year == batch_year)
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (Student.name.ilike(search_fmt)) | 
            (Student.roll_number.ilike(search_fmt)) |
            (Student.email.ilike(search_fmt))
        )
    
    students = query.offset(skip).limit(limit).all()
    results = []
    
    for s in students:
        latest_risk = db.query(RiskScore).filter(RiskScore.student_id == s.id).order_by(desc(RiskScore.created_at)).first()
        
        if risk_tier and latest_risk and latest_risk.risk_tier.lower() != risk_tier.lower():
            continue
        elif risk_tier and not latest_risk:
            continue

        item = StudentListItem(
            id=s.id,
            roll_number=s.roll_number,
            name=s.name,
            email=s.email,
            department=s.department,
            batch_year=s.batch_year,
            family_income_bracket=s.family_income_bracket,
            first_generation=s.first_generation,
            created_at=s.created_at,
            latest_risk=RiskScoreBase.model_validate(latest_risk) if latest_risk else None
        )
        results.append(item)
        
    return results

@router.get("/{student_id}", response_model=StudentDetail)
def get_student_detail(
    student_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student record not found")
        
    attendance = db.query(AttendanceRecord).filter(AttendanceRecord.student_id == student.id).order_by(desc(AttendanceRecord.recorded_date)).first()
    academic = db.query(AcademicRecord).filter(AcademicRecord.student_id == student.id).order_by(desc(AcademicRecord.recorded_date)).first()
    behaviour = db.query(BehaviourRecord).filter(BehaviourRecord.student_id == student.id).order_by(desc(BehaviourRecord.recorded_date)).first()
    socio = db.query(SocioEconomicSignal).filter(SocioEconomicSignal.student_id == student.id).order_by(desc(SocioEconomicSignal.recorded_date)).first()
    
    risk_history = db.query(RiskScore).filter(RiskScore.student_id == student.id).order_by(RiskScore.created_at).all()
    latest_risk = risk_history[-1] if risk_history else None

    return StudentDetail(
        id=student.id,
        roll_number=student.roll_number,
        name=student.name,
        email=student.email,
        department=student.department,
        batch_year=student.batch_year,
        family_income_bracket=student.family_income_bracket,
        first_generation=student.first_generation,
        created_at=student.created_at,
        attendance=AttendanceRecordBase.model_validate(attendance) if attendance else None,
        academic=AcademicRecordBase.model_validate(academic) if academic else None,
        behaviour=BehaviourRecordBase.model_validate(behaviour) if behaviour else None,
        socio_economic=SocioEconomicSignalBase.model_validate(socio) if socio else None,
        latest_risk=RiskScoreBase.model_validate(latest_risk) if latest_risk else None,
        risk_history=[RiskScoreBase.model_validate(r) for r in risk_history]
    )
