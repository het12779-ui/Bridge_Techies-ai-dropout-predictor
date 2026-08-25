from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from app.database import get_db
from app.models.schema import Student, RiskScore, Intervention, ChatLog
from app.schemas.schemas import DashboardStats, DepartmentRiskDistribution
from app.core.auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard Analytics"])

@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    students = db.query(Student).all()
    total_students = len(students)
    
    red_count = 0
    amber_count = 0
    green_count = 0
    total_dp = 0.0

    for s in students:
        latest = db.query(RiskScore).filter(RiskScore.student_id == s.id).order_by(desc(RiskScore.created_at)).first()
        if latest:
            total_dp += latest.dp_score
            if latest.risk_tier == "Red":
                red_count += 1
            elif latest.risk_tier == "Amber":
                amber_count += 1
            else:
                green_count += 1
        else:
            green_count += 1 # default safe

    avg_dp = round(total_dp / max(1, total_students), 1)
    active_interventions = db.query(Intervention).filter(Intervention.status != "resolved").count()
    escalated_count = db.query(ChatLog).filter(ChatLog.is_escalation == True).distinct(ChatLog.student_id).count()

    return DashboardStats(
        total_students=total_students,
        red_count=red_count,
        amber_count=amber_count,
        green_count=green_count,
        high_risk=red_count,
        medium_risk=amber_count,
        low_risk=green_count,
        avg_dp_score=avg_dp,
        active_interventions=active_interventions,
        pending_interventions=active_interventions,
        escalated_count=escalated_count,
        red_trend=-4.2,   # Simulated 4-week trend improvements
        amber_trend=-2.1,
        green_trend=+6.3
    )

@router.get("/department-risk")
@router.get("/trends")
def get_department_trends(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    students = db.query(Student).all()
    dept_map = {}

    for s in students:
        if s.department not in dept_map:
            dept_map[s.department] = {"department": s.department, "red": 0, "amber": 0, "green": 0, "total": 0}
        
        dept_map[s.department]["total"] += 1
        latest = db.query(RiskScore).filter(RiskScore.student_id == s.id).order_by(desc(RiskScore.created_at)).first()
        if latest:
            if latest.risk_tier == "Red":
                dept_map[s.department]["red"] += 1
            elif latest.risk_tier == "Amber":
                dept_map[s.department]["amber"] += 1
            else:
                dept_map[s.department]["green"] += 1
        else:
            dept_map[s.department]["green"] += 1

    return list(dept_map.values())
