from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import models, schemas, auth, ml_engine, ai_mentor
from database import engine, Base, get_db
from init_db import init_database
from seed_data import seed_database
import uuid
from datetime import datetime

init_database()

app = FastAPI(title="Dropout Predictor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://frontend:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    seed_database()

# ==================== AUTH ====================
@app.post("/api/v1/auth/register", response_model=schemas.Token)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pw = auth.get_password_hash(user.password)
    new_user = models.User(
        id=uuid.uuid4(),
        email=user.email,
        hashed_password=hashed_pw,
        full_name=user.full_name,
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    token = auth.create_access_token({"sub": str(new_user.id)})
    return {"access_token": token, "token_type": "bearer"}

@app.post("/api/v1/auth/login", response_model=schemas.Token)
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not auth.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = auth.create_access_token({"sub": str(db_user.id)})
    return {"access_token": token, "token_type": "bearer"}

@app.get("/api/v1/auth/me", response_model=schemas.UserOut)
def get_me(current_user = Depends(auth.get_current_active_user)):
    return current_user

# ==================== STUDENTS ====================
@app.get("/api/v1/students", response_model=List[schemas.StudentOut])
def get_students(
    skip: int = 0, 
    limit: int = 100, 
    tier: Optional[str] = None,
    department: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    query = db.query(models.Student)
    if department:
        query = query.filter(models.Student.department == department)
    
    if tier:
        from sqlalchemy import func
        subquery = db.query(
            models.RiskScore.student_id,
            func.max(models.RiskScore.created_at).label('max_date')
        ).group_by(models.RiskScore.student_id).subquery()
        
        latest_scores = db.query(models.RiskScore).join(
            subquery,
            (models.RiskScore.student_id == subquery.c.student_id) &
            (models.RiskScore.created_at == subquery.c.max_date)
        ).filter(models.RiskScore.risk_tier == tier).all()
        
        student_ids = [s.student_id for s in latest_scores]
        query = query.filter(models.Student.id.in_(student_ids))
    
    students = query.offset(skip).limit(limit).all()
    
    # Attach latest risk scores
    from sqlalchemy import func
    subquery = db.query(
        models.RiskScore.student_id,
        func.max(models.RiskScore.created_at).label('max_date')
    ).group_by(models.RiskScore.student_id).subquery()
    
    latest_risks = {
        r.student_id: {
            "dp_score": r.dp_score,
            "risk_tier": r.risk_tier,
            "explanation": r.explanation,
            "engine_used": r.engine_used
        }
        for r in db.query(models.RiskScore).join(
            subquery,
            (models.RiskScore.student_id == subquery.c.student_id) &
            (models.RiskScore.created_at == subquery.c.max_date)
        ).all()
    }
    
    result = []
    for s in students:
        s_dict = schemas.StudentOut.model_validate(s) if hasattr(schemas.StudentOut, 'model_validate') else schemas.StudentOut.from_orm(s)
        s_dict.latest_risk = latest_risks.get(s.id)
        result.append(s_dict)
        
    return result

@app.get("/api/v1/students/{student_id}", response_model=schemas.StudentDetail)
def get_student(
    student_id: uuid.UUID, 
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    attendance = db.query(models.AttendanceRecord).filter(
        models.AttendanceRecord.student_id == student_id
    ).order_by(models.AttendanceRecord.recorded_date.desc()).first()
    
    academic = db.query(models.AcademicRecord).filter(
        models.AcademicRecord.student_id == student_id
    ).order_by(models.AcademicRecord.recorded_date.desc()).first()
    
    behaviour = db.query(models.BehaviourRecord).filter(
        models.BehaviourRecord.student_id == student_id
    ).order_by(models.BehaviourRecord.recorded_date.desc()).first()
    
    socio = db.query(models.SocioEconomicSignal).filter(
        models.SocioEconomicSignal.student_id == student_id
    ).order_by(models.SocioEconomicSignal.recorded_date.desc()).first()
    
    latest_risk = db.query(models.RiskScore).filter(
        models.RiskScore.student_id == student_id
    ).order_by(models.RiskScore.created_at.desc()).first()
    
    try:
        result = schemas.StudentDetail.model_validate(student)
    except AttributeError:
        result = schemas.StudentDetail.from_orm(student)
        
    result.attendance = {
        "current_pct": attendance.current_pct,
        "absence_streak": attendance.absence_streak,
        "monday_pattern": attendance.monday_pattern
    } if attendance else None
    
    result.academic = {
        "semester_gpa": academic.semester_gpa,
        "internal_test_avg": academic.internal_test_avg,
        "backlog_count": academic.backlog_count,
        "grade_trend": academic.grade_trend
    } if academic else None
    
    result.behaviour = {
        "lms_login_recency_days": behaviour.lms_login_recency_days,
        "assignment_late_pct": behaviour.assignment_late_pct,
        "library_visits_monthly": behaviour.library_visits_monthly,
        "remedial_attendance_pct": behaviour.remedial_attendance_pct
    } if behaviour else None
    
    result.socio_economic = {
        "fee_delay_streak": socio.fee_delay_streak,
        "scholarship_status": socio.scholarship_status,
        "commute_distance_km": socio.commute_distance_km
    } if socio else None
    
    result.latest_risk = {
        "dp_score": latest_risk.dp_score,
        "risk_tier": latest_risk.risk_tier,
        "explanation": latest_risk.explanation,
        "engine_used": latest_risk.engine_used
    } if latest_risk else None
    
    return result

# ==================== PREDICTIONS ====================
@app.post("/api/v1/predict/{student_id}", response_model=schemas.RiskScoreOut)
def predict_student(
    student_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    student = get_student(student_id, db, current_user)
    
    student_dict = {
        "attendance": student.attendance or {},
        "academic": student.academic or {},
        "behaviour": student.behaviour or {},
        "socio_economic": student.socio_economic or {}
    }
    
    score, tier, explanation, engine = ml_engine.predict_dropout(student_dict)
    
    risk = models.RiskScore(
        id=uuid.uuid4(),
        student_id=student_id,
        dp_score=score,
        risk_tier=tier,
        explanation=explanation,
        engine_used=engine
    )
    db.add(risk)
    db.commit()
    db.refresh(risk)
    
    return risk

@app.get("/api/v1/predict/batch", response_model=List[schemas.RiskScoreOut])
def get_batch_predictions(
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    from sqlalchemy import func
    subquery = db.query(
        models.RiskScore.student_id,
        func.max(models.RiskScore.created_at).label('max_date')
    ).group_by(models.RiskScore.student_id).subquery()
    
    risks = db.query(models.RiskScore).join(
        subquery,
        (models.RiskScore.student_id == subquery.c.student_id) &
        (models.RiskScore.created_at == subquery.c.max_date)
    ).all()
    
    return risks

# ==================== DASHBOARD ====================
@app.get("/api/v1/dashboard/stats", response_model=schemas.DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    total = db.query(models.Student).count()
    
    from sqlalchemy import func
    subquery = db.query(
        models.RiskScore.student_id,
        func.max(models.RiskScore.created_at).label('max_date')
    ).group_by(models.RiskScore.student_id).subquery()
    
    latest_risks = db.query(models.RiskScore).join(
        subquery,
        (models.RiskScore.student_id == subquery.c.student_id) &
        (models.RiskScore.created_at == subquery.c.max_date)
    )
    
    high = latest_risks.filter(models.RiskScore.risk_tier == "red").count()
    medium = latest_risks.filter(models.RiskScore.risk_tier == "amber").count()
    low = latest_risks.filter(models.RiskScore.risk_tier == "green").count()
    pending = db.query(models.Intervention).filter(
        models.Intervention.status.in_(["contacted", "in-progress"])
    ).count()
    
    return {
        "total_students": total,
        "high_risk": high,
        "medium_risk": medium,
        "low_risk": low,
        "pending_interventions": pending
    }

@app.get("/api/v1/dashboard/department-risk", response_model=List[schemas.DepartmentRisk])
def get_department_risk(
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    departments = db.query(models.Student.department).distinct().all()
    result = []
    
    for dept in departments:
        dept_name = dept[0]
        students = db.query(models.Student).filter(models.Student.department == dept_name).all()
        
        green, amber, red = 0, 0, 0
        for s in students:
            latest = db.query(models.RiskScore).filter(
                models.RiskScore.student_id == s.id
            ).order_by(models.RiskScore.created_at.desc()).first()
            
            if latest:
                if latest.risk_tier == "green": green += 1
                elif latest.risk_tier == "amber": amber += 1
                else: red += 1
        
        result.append({
            "department": dept_name,
            "green": green,
            "amber": amber,
            "red": red
        })
    
    return result

# ==================== INTERVENTIONS ====================
@app.get("/api/v1/interventions/recommend/{student_id}")
def recommend_interventions(
    student_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    student = get_student(student_id, db, current_user)
    attendance = student.attendance or {}
    academic = student.academic or {}
    socio = student.socio_economic or {}
    
    recommendations = []
    
    if attendance.get("current_pct", 100) < 75:
        recommendations.append({
            "type": "Attendance Support",
            "description": "Schedule counsellor meeting + notify parent/guardian",
            "priority": "high",
            "icon": "users"
        })
    
    if academic.get("backlog_count", 0) > 0:
        recommendations.append({
            "type": "Academic Support",
            "description": "Enroll in remedial class + assign peer tutor",
            "priority": "high",
            "icon": "book-open"
        })
    
    if socio.get("fee_delay_streak", 0) > 0:
        recommendations.append({
            "type": "Financial Aid",
            "description": "Refer to scholarship/fee-waiver desk",
            "priority": "high",
            "icon": "wallet"
        })
    
    if not recommendations:
        recommendations.append({
            "type": "General Check-in",
            "description": "Routine mentor check-in and encouragement",
            "priority": "low",
            "icon": "heart"
        })
    
    return {"student_id": student_id, "recommendations": recommendations}

@app.post("/api/v1/interventions", response_model=schemas.InterventionOut)
def create_intervention(
    intervention: schemas.InterventionCreate,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    new_int = models.Intervention(
        id=uuid.uuid4(),
        student_id=intervention.student_id,
        assigned_mentor_id=current_user.id,
        intervention_type=intervention.intervention_type,
        notes=intervention.notes
    )
    db.add(new_int)
    db.commit()
    db.refresh(new_int)
    return new_int

@app.get("/api/v1/interventions", response_model=List[schemas.InterventionOut])
def get_interventions(
    student_id: Optional[uuid.UUID] = None,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    query = db.query(models.Intervention)
    if student_id:
        query = query.filter(models.Intervention.student_id == student_id)
    return query.order_by(models.Intervention.created_at.desc()).all()

@app.put("/api/v1/interventions/{intervention_id}", response_model=schemas.InterventionOut)
def update_intervention(
    intervention_id: uuid.UUID,
    update: schemas.InterventionUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    intervention = db.query(models.Intervention).filter(
        models.Intervention.id == intervention_id
    ).first()
    
    if not intervention:
        raise HTTPException(status_code=404, detail="Intervention not found")
    
    intervention.status = update.status
    if update.notes:
        intervention.notes = update.notes
    if update.status == "resolved":
        intervention.resolved_at = datetime.utcnow()
    
    db.commit()
    db.refresh(intervention)
    return intervention

# ==================== CHAT ====================
@app.post("/api/v1/chat/initiate/{student_id}/{tier}")
def initiate_chat(
    student_id: uuid.UUID,
    tier: int,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    student = get_student(student_id, db, current_user)
    
    greeting = ""
    if tier == 1:
        greeting = f"Hi {student.name}! How are your classes going this week?"
    elif tier == 2:
        greeting = f"Hi {student.name}, I noticed some academic challenges. How can I help you today?"
    else:
        greeting = f"I've notified your mentor about your situation, {student.name}."
    
    chat = models.ChatLog(
        id=uuid.uuid4(),
        student_id=student_id,
        tier=tier,
        message=greeting,
        sender="ai"
    )
    db.add(chat)
    db.commit()
    
    return {"message": greeting, "tier": tier}

@app.post("/api/v1/chat/message")
def send_message(
    data: schemas.ChatMessage,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    student_msg = models.ChatLog(
        id=uuid.uuid4(),
        student_id=data.student_id,
        tier=1,
        message=data.message,
        sender=data.sender
    )
    db.add(student_msg)
    db.commit()
    
    student = get_student(data.student_id, db, current_user)
    risk_summary = student.latest_risk.get("explanation", "") if student.latest_risk else ""
    tier = 1 if student.latest_risk and student.latest_risk.get("risk_tier") == "green" else \
           2 if student.latest_risk and student.latest_risk.get("risk_tier") == "amber" else 3
    
    ai_result = ai_mentor.get_ai_response(
        data.message, 
        tier, 
        risk_summary, 
        student.name.split()[0]
    )
    
    ai_msg = models.ChatLog(
        id=uuid.uuid4(),
        student_id=data.student_id,
        tier=tier,
        message=ai_result["response"],
        sender="ai",
        is_escalation=ai_result["escalate"]
    )
    db.add(ai_msg)
    db.commit()
    
    return {
        "response": ai_result["response"],
        "escalate": ai_result["escalate"],
        "tier": tier
    }

@app.get("/api/v1/chat/{student_id}", response_model=List[schemas.ChatMessageOut])
def get_chat_history(
    student_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    messages = db.query(models.ChatLog).filter(
        models.ChatLog.student_id == student_id
    ).order_by(models.ChatLog.created_at.asc()).all()
    return messages

# ==================== ADMIN UPLOAD ====================
@app.post("/api/v1/admin/upload-csv")
async def upload_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_active_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    import csv
    import io
    
    contents = await file.read()
    decoded = contents.decode('utf-8')
    reader = csv.DictReader(io.StringIO(decoded))
    
    count = 0
    for row in reader:
        student = models.Student(
            id=uuid.uuid4(),
            roll_number=row.get('roll_number', f"AUTO{count}"),
            name=row.get('name', 'Unknown'),
            email=row.get('email', ''),
            department=row.get('department', 'General'),
            batch_year=int(row.get('batch_year', 2024)),
            family_income_bracket=int(row.get('family_income_bracket', 3)),
            first_generation=row.get('first_generation', 'false').lower() == 'true'
        )
        db.add(student)
        count += 1
    
    db.commit()
    return {"message": f"Successfully uploaded {count} students"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
