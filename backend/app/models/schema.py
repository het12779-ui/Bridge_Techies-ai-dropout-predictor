import uuid
from datetime import datetime, date
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, 
    ForeignKey, Text, DateTime, Date
)
from sqlalchemy.orm import relationship
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class Student(Base):
    __tablename__ = "students"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    roll_number = Column(String(20), unique=True, index=True, nullable=False)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    department = Column(String(50), nullable=False)
    stream = Column(String(50), nullable=True)
    batch_year = Column(Integer, nullable=False)
    uploaded_at = Column(String(20), nullable=True)
    family_income_bracket = Column(Integer, default=3) # 1 (lowest) to 5 (highest)
    first_generation = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    attendance_records = relationship("AttendanceRecord", back_populates="student", cascade="all, delete-orphan")
    academic_records = relationship("AcademicRecord", back_populates="student", cascade="all, delete-orphan")
    behaviour_records = relationship("BehaviourRecord", back_populates="student", cascade="all, delete-orphan")
    socio_economic_signals = relationship("SocioEconomicSignal", back_populates="student", cascade="all, delete-orphan")
    risk_scores = relationship("RiskScore", back_populates="student", cascade="all, delete-orphan")
    interventions = relationship("Intervention", back_populates="student", cascade="all, delete-orphan")
    chat_logs = relationship("ChatLog", back_populates="student", cascade="all, delete-orphan")
    outcome_metrics = relationship("OutcomeMetric", back_populates="student", cascade="all, delete-orphan")


class AttendanceRecord(Base):
    __tablename__ = "attendance_records"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    current_pct = Column(Float, nullable=False)
    absence_streak = Column(Integer, default=0)
    monday_pattern = Column(Boolean, default=False)
    recorded_date = Column(Date, default=date.today)

    student = relationship("Student", back_populates="attendance_records")


class AcademicRecord(Base):
    __tablename__ = "academic_records"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    semester_gpa = Column(Float, nullable=False)
    internal_test_avg = Column(Float, nullable=False)
    backlog_count = Column(Integer, default=0)
    grade_trend = Column(String(20), default="stable") # 'improving', 'stable', 'declining'
    recorded_date = Column(Date, default=date.today)

    student = relationship("Student", back_populates="academic_records")


class BehaviourRecord(Base):
    __tablename__ = "behaviour_records"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    lms_login_recency_days = Column(Integer, default=1)
    assignment_late_pct = Column(Float, default=0.0)
    library_visits_monthly = Column(Integer, default=5)
    remedial_attendance_pct = Column(Float, default=0.0)
    recorded_date = Column(Date, default=date.today)

    student = relationship("Student", back_populates="behaviour_records")


class SocioEconomicSignal(Base):
    __tablename__ = "socio_economic_signals"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    fee_delay_streak = Column(Integer, default=0) # in months
    scholarship_status = Column(String(50), default="none") # 'none', 'applied', 'active', 'delayed'
    commute_distance_km = Column(Float, default=10.0)
    recorded_date = Column(Date, default=date.today)

    student = relationship("Student", back_populates="socio_economic_signals")


class RiskScore(Base):
    __tablename__ = "risk_scores"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    dp_score = Column(Float, nullable=False) # 0 to 100
    risk_tier = Column(String(10), nullable=False) # 'Green', 'Amber', 'Red'
    explanation = Column(Text, nullable=False)
    engine_used = Column(String(50), default="ML_Stacking_Ensemble") # 'ML_Stacking_Ensemble' or 'RuleEngine_Blended'
    confidence = Column(Float, default=0.85)
    attendance_dim = Column(Float, default=75.0)
    academic_dim = Column(Float, default=70.0)
    behaviour_dim = Column(Float, default=80.0)
    socio_dim = Column(Float, default=75.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="risk_scores")


class Intervention(Base):
    __tablename__ = "interventions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    assigned_mentor_id = Column(String(36), nullable=True)
    intervention_type = Column(String(100), nullable=False)
    status = Column(String(50), default="contacted") # 'contacted', 'in-progress', 'resolved'
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

    student = relationship("Student", back_populates="interventions")


class ChatLog(Base):
    __tablename__ = "chat_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    tier = Column(Integer, default=1)
    message = Column(Text, nullable=False)
    sender = Column(String(20), nullable=False) # 'ai', 'student', 'system'
    is_escalation = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("Student", back_populates="chat_logs")


class OutcomeMetric(Base):
    __tablename__ = "outcome_metrics"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    student_id = Column(String(36), ForeignKey("students.id"), nullable=False)
    week_no = Column(Integer, default=1)
    pre_intervention_dp = Column(Float, default=75.0)
    post_intervention_attendance = Column(Float, default=80.0)
    post_intervention_gpa = Column(Float, default=7.2)
    dp_score_delta = Column(Float, default=-15.0) # negative means reduced risk
    is_recovered = Column(Boolean, default=True) # Red -> Amber or Amber -> Green
    recorded_date = Column(Date, default=date.today)

    student = relationship("Student", back_populates="outcome_metrics")
