from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID

# ========== AUTH ==========
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str = Field(..., min_length=2)
    role: str = "mentor"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: UUID
    email: str
    full_name: str
    role: str
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# ========== STUDENT ==========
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

class StudentOut(StudentBase):
    id: UUID
    created_at: datetime
    latest_risk: Optional[dict] = None
    class Config:
        from_attributes = True

class StudentDetail(StudentOut):
    attendance: Optional[dict] = None
    academic: Optional[dict] = None
    behaviour: Optional[dict] = None
    socio_economic: Optional[dict] = None
    latest_risk: Optional[dict] = None

# ========== RISK ==========
class RiskScoreOut(BaseModel):
    id: UUID
    student_id: UUID
    dp_score: float
    risk_tier: str
    explanation: str
    engine_used: str
    created_at: datetime
    class Config:
        from_attributes = True

# ========== INTERVENTION ==========
class InterventionCreate(BaseModel):
    student_id: UUID
    intervention_type: str
    notes: Optional[str] = ""

class InterventionUpdate(BaseModel):
    status: str
    notes: Optional[str] = None

class InterventionOut(BaseModel):
    id: UUID
    student_id: UUID
    intervention_type: str
    status: str
    notes: Optional[str]
    created_at: datetime
    resolved_at: Optional[datetime]
    class Config:
        from_attributes = True

# ========== CHAT ==========
class ChatMessage(BaseModel):
    student_id: UUID
    message: str
    sender: str = "student"

class ChatMessageOut(BaseModel):
    id: UUID
    tier: int
    message: str
    sender: str
    is_escalation: bool
    created_at: datetime
    class Config:
        from_attributes = True

# ========== DASHBOARD ==========
class DashboardStats(BaseModel):
    total_students: int
    high_risk: int
    medium_risk: int
    low_risk: int
    pending_interventions: int

class DepartmentRisk(BaseModel):
    department: str
    green: int
    amber: int
    red: int

class InterventionRecommendations(BaseModel):
    student_id: UUID
    recommendations: List[dict]
