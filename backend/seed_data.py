from database import SessionLocal, Base, engine
from models import Student, AttendanceRecord, AcademicRecord, BehaviourRecord, SocioEconomicSignal, RiskScore, User
from ml_engine import predict_dropout
from auth import get_password_hash
from init_db import init_database
import uuid
import random
from datetime import datetime

DEPARTMENTS = ["CSE", "IT", "Mechanical", "Civil", "Electrical"]
NAMES = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Arnav", "Ayaan", "Krishna", 
         "Ishaan", "Aadhya", "Ananya", "Diya", "Saanvi", "Aaradhya", "Navya", "Anvi", "Pari", 
         "Kavya", "Sara", "Rahul", "Priya", "Amit", "Sneha", "Raj", "Neha", "Vikram", "Pooja"]
SURNAMES = ['Kumar', 'Singh', 'Patel', 'Shah', 'Gupta', 'Sharma', 'Reddy', 'Nair', 'Desai', 'Mehta']

def seed_database():
    init_database()
    db = SessionLocal()
    
    if db.query(Student).first():
        print("Database already seeded")
        db.close()
        return
    
    print("Seeding database...")
    
    # Create default users
    mentor = User(
        id=uuid.uuid4(),
        email="mentor@ldrphackathon.com",
        hashed_password=get_password_hash("hackathon2026"),
        full_name="Dr. Mentor Singh",
        role="mentor"
    )
    db.add(mentor)
    
    admin = User(
        id=uuid.uuid4(),
        email="admin@ldrphackathon.com",
        hashed_password=get_password_hash("hackathon2026"),
        full_name="Admin User",
        role="admin"
    )
    db.add(admin)
    
    for i in range(500):
        dept = random.choice(DEPARTMENTS)
        year = random.choice([2022, 2023, 2024, 2025])
        first = random.choice(NAMES)
        last = random.choice(SURNAMES)
        name = f"{first} {last}"
        
        student = Student(
            id=uuid.uuid4(),
            roll_number=f"LDRP{year}{dept[:3].upper()}{str(i+1).zfill(3)}",
            name=name,
            email=f"{first.lower()}.{last.lower()}{i}@ldrpi.edu",
            department=dept,
            batch_year=year,
            family_income_bracket=random.randint(1, 5),
            first_generation=random.choice([True, False])
        )
        db.add(student)
        db.flush()
        
        attendance_pct = max(30, min(100, random.gauss(78, 15)))
        att = AttendanceRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            current_pct=round(attendance_pct, 1),
            absence_streak=random.randint(0, 10) if attendance_pct < 80 else 0,
            monday_pattern=random.choice([True, False]) if attendance_pct < 75 else False
        )
        db.add(att)
        
        gpa = max(4.0, min(10.0, random.gauss(7.0, 1.5)))
        backlog = max(0, int((10 - gpa) * random.uniform(0.5, 1.5))) if gpa < 8 else 0
        
        acad = AcademicRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            semester_gpa=round(gpa, 2),
            internal_test_avg=round(random.gauss(gpa, 0.5), 2),
            backlog_count=backlog,
            grade_trend=random.choice(["improving", "declining", "stable"])
        )
        db.add(acad)
        
        beh = BehaviourRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            lms_login_recency_days=random.randint(0, 14) if gpa > 7 else random.randint(7, 30),
            assignment_late_pct=round(random.uniform(0, 50) if gpa < 7 else random.uniform(0, 15), 1),
            library_visits_monthly=random.randint(0, 20),
            remedial_attendance_pct=round(random.uniform(20, 80), 1)
        )
        db.add(beh)
        
        socio = SocioEconomicSignal(
            id=uuid.uuid4(),
            student_id=student.id,
            fee_delay_streak=random.randint(0, 4) if student.family_income_bracket < 3 else 0,
            scholarship_status=random.choice(["active", "lapsed", "none"]),
            commute_distance_km=round(random.uniform(2, 50), 1)
        )
        db.add(socio)
        
        student_dict = {
            "attendance": {"current_pct": att.current_pct, "absence_streak": att.absence_streak},
            "academic": {"semester_gpa": acad.semester_gpa, "backlog_count": acad.backlog_count},
            "behaviour": {"lms_login_recency_days": beh.lms_login_recency_days, "assignment_late_pct": beh.assignment_late_pct},
            "socio_economic": {"fee_delay_streak": socio.fee_delay_streak, "family_income_bracket": student.family_income_bracket}
        }
        
        score, tier, explanation, engine = predict_dropout(student_dict)
        
        risk = RiskScore(
            id=uuid.uuid4(),
            student_id=student.id,
            dp_score=score,
            risk_tier=tier,
            explanation=explanation,
            engine_used=engine
        )
        db.add(risk)
        
        if (i + 1) % 100 == 0:
            print(f"Seeded {i + 1} students...")
    
    db.commit()
    db.close()
    print("Database seeding complete!")

if __name__ == "__main__":
    seed_database()
