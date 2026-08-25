from typing import List, Optional, Any, Dict
from datetime import datetime, date
from pydantic import BaseModel, EmailStr

# Auth Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: str
    email: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class LoginRequest(BaseModel):
    username: str # email
    password: str

# Student & Dimension Record Schemas
class AttendanceRecordBase(BaseModel):
    current_pct: float
    absence_streak: int = 0
    monday_pattern: bool = False
    recorded_date: Optional[date] = None

    class Config:
        from_attributes = True

class AcademicRecordBase(BaseModel):
    semester_gpa: float
    internal_test_avg: float
    backlog_count: int = 0
    grade_trend: str = "stable"
    recorded_date: Optional[date] = None

    class Config:
        from_attributes = True

class BehaviourRecordBase(BaseModel):
    lms_login_recency_days: int = 1
    assignment_late_pct: float = 0.0
    library_visits_monthly: int = 5
    remedial_attendance_pct: float = 0.0
    recorded_date: Optional[date] = None

    class Config:
        from_attributes = True

class SocioEconomicSignalBase(BaseModel):
    fee_delay_streak: int = 0
    scholarship_status: str = "none"
    commute_distance_km: float = 10.0
    recorded_date: Optional[date] = None

    class Config:
        from_attributes = True

class RiskScoreBase(BaseModel):
    dp_score: float
    risk_tier: str
    explanation: str
    engine_used: str
    confidence: float
    attendance_dim: float
    academic_dim: float
    behaviour_dim: float
    socio_dim: float
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class StudentBase(BaseModel):
    roll_number: str
    name: str
    email: str
    department: str
    stream: Optional[str] = None
    batch_year: int
    uploaded_at: Optional[str] = None
    uploadedAt: Optional[str] = None
    family_income_bracket: int = 3
    first_generation: bool = False

class StudentCreate(StudentBase):
    pass

class StudentListItem(StudentBase):
    id: str
    latest_risk: Optional[RiskScoreBase] = None
    created_at: datetime

    class Config:
        from_attributes = True

class StudentDetail(StudentBase):
    id: str
    created_at: datetime
    attendance: Optional[AttendanceRecordBase] = None
    academic: Optional[AcademicRecordBase] = None
    behaviour: Optional[BehaviourRecordBase] = None
    socio_economic: Optional[SocioEconomicSignalBase] = None
    latest_risk: Optional[RiskScoreBase] = None
    risk_history: List[RiskScoreBase] = []
    
    class Config:
        from_attributes = True

# Intervention Schemas
class InterventionBase(BaseModel):
    student_id: str
    intervention_type: str
    assigned_mentor_id: Optional[str] = None
    notes: Optional[str] = None
    status: str = "contacted"

class InterventionCreate(InterventionBase):
    pass

class InterventionUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None

class InterventionResponse(InterventionBase):
    id: str
    created_at: datetime
    resolved_at: Optional[datetime] = None
    student_name: Optional[str] = None
    student_roll: Optional[str] = None

    class Config:
        from_attributes = True

class RecommendedAction(BaseModel):
    rank: int
    action_type: str
    title: str
    description: str
    priority: str # 'High', 'Medium', 'Standard'
    suggested_by: str

# Chat Schemas
class ChatInitiateRequest(BaseModel):
    student_id: str
    tier: Optional[int] = 1

class ChatMessageRequest(BaseModel):
    student_id: str
    message: str
    sender: str = "student" # 'student', 'mentor'
    simulate_student_response: bool = False

class ChatLogResponse(BaseModel):
    id: str
    student_id: str
    tier: int
    message: str
    sender: str
    is_escalation: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Dashboard & Outcome Schemas
class DashboardStats(BaseModel):
    total_students: int
    red_count: int
    amber_count: int
    green_count: int
    high_risk: Optional[int] = None
    medium_risk: Optional[int] = None
    low_risk: Optional[int] = None
    avg_dp_score: float
    active_interventions: int
    pending_interventions: Optional[int] = None
    escalated_count: int
    red_trend: float = 0.0 # week-over-week % delta
    amber_trend: float = 0.0
    green_trend: float = 0.0

class DepartmentRiskDistribution(BaseModel):
    department: str
    red: int
    amber: int
    green: int
    total: int

class OutcomeImpactStats(BaseModel):
    total_intervened: int
    recovered_count: int
    recovery_rate_pct: float # e.g. 78.5%
    avg_dp_reduction: float
    avg_attendance_gain: float
    avg_gpa_gain: float
    tier_transitions: Dict[str, int]
