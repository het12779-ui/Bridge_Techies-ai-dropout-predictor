import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.types import TypeDecorator, CHAR
from database import Base

class GUID(TypeDecorator):
    """Platform-independent GUID type.
    Uses CHAR(36) to store UUIDs as strings on SQLite and PostgreSQL.
    """
    impl = CHAR(36)
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        elif isinstance(value, uuid.UUID):
            return str(value)
        return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        if isinstance(value, uuid.UUID):
            return value
        try:
            return uuid.UUID(str(value))
        except (TypeError, ValueError):
            return value

UUID = GUID

class User(Base):
    __tablename__ = "users"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="mentor")
    created_at = Column(DateTime, default=datetime.utcnow)

class Student(Base):
    __tablename__ = "students"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    roll_number = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    department = Column(String, nullable=False)
    stream = Column(String, nullable=True)
    batch_year = Column(Integer, nullable=False)
    uploaded_at = Column(String, nullable=True)
    family_income_bracket = Column(Integer, default=3)
    first_generation = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class AttendanceRecord(Base):
    __tablename__ = "attendance_records"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID, ForeignKey("students.id"), nullable=False)
    current_pct = Column(Float, default=75.0)
    absence_streak = Column(Integer, default=0)
    monday_pattern = Column(Boolean, default=False)
    recorded_date = Column(DateTime, default=datetime.utcnow)

class AcademicRecord(Base):
    __tablename__ = "academic_records"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID, ForeignKey("students.id"), nullable=False)
    semester_gpa = Column(Float, default=7.0)
    internal_test_avg = Column(Float, default=7.0)
    backlog_count = Column(Integer, default=0)
    grade_trend = Column(String, default="stable")
    recorded_date = Column(DateTime, default=datetime.utcnow)

class BehaviourRecord(Base):
    __tablename__ = "behaviour_records"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID, ForeignKey("students.id"), nullable=False)
    lms_login_recency_days = Column(Integer, default=1)
    assignment_late_pct = Column(Float, default=0.0)
    library_visits_monthly = Column(Integer, default=5)
    remedial_attendance_pct = Column(Float, default=50.0)
    recorded_date = Column(DateTime, default=datetime.utcnow)

class SocioEconomicSignal(Base):
    __tablename__ = "socio_economic_signals"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID, ForeignKey("students.id"), nullable=False)
    fee_delay_streak = Column(Integer, default=0)
    scholarship_status = Column(String, default="none")
    commute_distance_km = Column(Float, default=10.0)
    recorded_date = Column(DateTime, default=datetime.utcnow)

class RiskScore(Base):
    __tablename__ = "risk_scores"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID, ForeignKey("students.id"), nullable=False)
    dp_score = Column(Float, default=0.0)
    risk_tier = Column(String, default="green")
    explanation = Column(Text, default="")
    engine_used = Column(String, default="rule")
    created_at = Column(DateTime, default=datetime.utcnow)

class Intervention(Base):
    __tablename__ = "interventions"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID, ForeignKey("students.id"), nullable=False)
    assigned_mentor_id = Column(UUID, ForeignKey("users.id"), nullable=False)
    intervention_type = Column(String, nullable=False)
    status = Column(String, default="contacted")
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

class ChatLog(Base):
    __tablename__ = "chat_logs"
    id = Column(UUID, primary_key=True, default=uuid.uuid4)
    student_id = Column(UUID, ForeignKey("students.id"), nullable=False)
    tier = Column(Integer, default=1)
    message = Column(Text, nullable=False)
    sender = Column(String, nullable=False)
    is_escalation = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
