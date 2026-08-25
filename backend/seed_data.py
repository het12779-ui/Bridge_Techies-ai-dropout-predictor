from database import SessionLocal
from models import Student, AttendanceRecord, AcademicRecord, BehaviourRecord, SocioEconomicSignal, RiskScore, User, Intervention, ChatLog
from ml_engine import predict_dropout, get_rule_based_score
from auth import get_password_hash
import uuid
import random
from datetime import datetime, timedelta

DEPARTMENTS = ["CSE", "IT", "Mechanical", "Civil", "Electrical"]
FIRST_NAMES = ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Arnav", "Ayaan", "Krishna", 
               "Ishaan", "Aadhya", "Ananya", "Diya", "Saanvi", "Aaradhya", "Navya", "Anvi", "Pari", 
               "Kavya", "Sara", "Rahul", "Priya", "Amit", "Sneha", "Raj", "Neha", "Vikram", "Pooja",
               "Rohan", "Siddharth", "Tanvi", "Meera", "Karan", "Divya", "Yash", "Naina"]
LAST_NAMES = ['Kumar', 'Singh', 'Patel', 'Shah', 'Gupta', 'Sharma', 'Reddy', 'Nair', 'Desai', 'Mehta',
              'Iyer', 'Joshi', 'Rao', 'Malhotra', 'Agarwal', 'Banerjee', 'Choudhary', 'Pillai']

def generate_correlated_student_data():
    """
    Generates realistic correlated data so risk scores vary meaningfully.
    High risk students have: low attendance, high backlog, fee delays, low LMS activity.
    """
    # Base traits
    family_income = random.randint(1, 5)  # 1=poor, 5=rich
    first_gen = random.choice([True, False])
    
    # Attendance: Correlated with income and motivation
    base_attendance = random.gauss(75 if family_income <= 2 else 85, 12)
    attendance_pct = max(25, min(100, base_attendance))
    
    # Academic: Correlated with attendance
    base_gpa = 4 + (attendance_pct / 100) * 5 + random.gauss(0, 0.8)
    gpa = max(4.0, min(10.0, base_gpa))
    backlog = max(0, int((10 - gpa) * random.uniform(0.3, 1.2))) if gpa < 8 else random.choice([0, 0, 0, 1])
    
    # Behaviour: Correlated with academic performance
    lms_recency = random.randint(0, 3) if gpa > 7.5 else random.randint(5, 25)
    late_pct = random.uniform(0, 15) if gpa > 7 else random.uniform(20, 70)
    library_visits = random.randint(8, 20) if gpa > 7 else random.randint(0, 8)
    
    # Socio-economic: Income already set
    fee_delay = random.randint(2, 5) if family_income <= 2 else random.randint(0, 1)
    scholarship = "lapsed" if fee_delay > 2 else random.choice(["active", "active", "none"])
    commute = random.uniform(5, 45)
    
    return {
        "family_income": family_income,
        "first_generation": first_gen,
        "attendance": {
            "current_pct": round(attendance_pct, 1),
            "absence_streak": random.randint(0, 8) if attendance_pct < 80 else 0,
            "monday_pattern": random.choice([True, False]) if attendance_pct < 70 else False
        },
        "academic": {
            "semester_gpa": round(gpa, 2),
            "internal_test_avg": round(max(4, min(10, gpa + random.gauss(0, 0.4))), 2),
            "backlog_count": backlog,
            "grade_trend": "improving" if random.random() > 0.7 else "declining" if random.random() > 0.7 else "stable"
        },
        "behaviour": {
            "lms_login_recency_days": lms_recency,
            "assignment_late_pct": round(late_pct, 1),
            "library_visits_monthly": library_visits,
            "remedial_attendance_pct": round(random.uniform(30, 90), 1)
        },
        "socio_economic": {
            "fee_delay_streak": fee_delay,
            "scholarship_status": scholarship,
            "commute_distance_km": round(commute, 1)
        }
    }

from init_db import init_database

def seed_database():
    init_database()
    db = SessionLocal()
    
    if db.query(Student).first():
        print("Database already seeded")
        db.close()
        return
    
    print("Seeding database with 500 realistic students...")
    
    # Create default users
    mentor = User(
        id=uuid.uuid4(),
        email="mentor@ldrphackathon.com",
        hashed_password=get_password_hash("hackathon2026"),
        full_name="Dr. Rajesh Sharma",
        role="mentor"
    )
    db.add(mentor)
    
    admin = User(
        id=uuid.uuid4(),
        email="admin@ldrphackathon.com",
        hashed_password=get_password_hash("hackathon2026"),
        full_name="Prof. Admin Patel",
        role="admin"
    )
    db.add(admin)
    db.flush()
    
    # Pre-define some intervention types for variety
    intervention_types = [
        "Academic Support", "Attendance Support", "Financial Aid", 
        "General Check-in", "Parent Meeting", "Counselling Session"
    ]
    
    for i in range(500):
        dept = random.choice(DEPARTMENTS)
        year = random.choice([2022, 2023, 2024, 2025])
        first = random.choice(FIRST_NAMES)
        last = random.choice(LAST_NAMES)
        name = f"{first} {last}"
        
        # Generate correlated data
        data = generate_correlated_student_data()
        
        student = Student(
            id=uuid.uuid4(),
            roll_number=f"LDRP{year}{dept[:3].upper()}{str(i+1).zfill(3)}",
            name=name,
            email=f"{first.lower()}.{last.lower()}{i}@ldrpi.edu",
            department=dept,
            batch_year=year,
            family_income_bracket=data["family_income"],
            first_generation=data["first_generation"]
        )
        db.add(student)
        db.flush()
        
        # Attendance
        att = AttendanceRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            current_pct=data["attendance"]["current_pct"],
            absence_streak=data["attendance"]["absence_streak"],
            monday_pattern=data["attendance"]["monday_pattern"]
        )
        db.add(att)
        
        # Academic
        acad = AcademicRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            semester_gpa=data["academic"]["semester_gpa"],
            internal_test_avg=data["academic"]["internal_test_avg"],
            backlog_count=data["academic"]["backlog_count"],
            grade_trend=data["academic"]["grade_trend"]
        )
        db.add(acad)
        
        # Behaviour
        beh = BehaviourRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            lms_login_recency_days=data["behaviour"]["lms_login_recency_days"],
            assignment_late_pct=data["behaviour"]["assignment_late_pct"],
            library_visits_monthly=data["behaviour"]["library_visits_monthly"],
            remedial_attendance_pct=data["behaviour"]["remedial_attendance_pct"]
        )
        db.add(beh)
        
        # Socio-economic
        socio = SocioEconomicSignal(
            id=uuid.uuid4(),
            student_id=student.id,
            fee_delay_streak=data["socio_economic"]["fee_delay_streak"],
            scholarship_status=data["socio_economic"]["scholarship_status"],
            commute_distance_km=data["socio_economic"]["commute_distance_km"]
        )
        db.add(socio)
        
        # Predict
        student_dict = {
            "attendance": data["attendance"],
            "academic": data["academic"],
            "behaviour": data["behaviour"],
            "socio_economic": data["socio_economic"]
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
        
        # Create interventions for ~30% of students (especially high/medium risk)
        if tier in ['red', 'amber'] or random.random() < 0.15:
            num_interventions = random.randint(1, 3)
            for _ in range(num_interventions):
                int_type = random.choice(intervention_types)
                status = random.choice(["contacted", "in-progress", "resolved"])
                resolved = datetime.utcnow() if status == "resolved" else None
                
                intervention = Intervention(
                    id=uuid.uuid4(),
                    student_id=student.id,
                    assigned_mentor_id=mentor.id,
                    intervention_type=int_type,
                    status=status,
                    notes=f"Auto-generated {int_type.lower()} for {name}. Risk tier: {tier}.",
                    created_at=datetime.utcnow() - timedelta(days=random.randint(1, 30)),
                    resolved_at=resolved
                )
                db.add(intervention)
        
        # Create chat history for ~20% of students
        if random.random() < 0.2:
            chat_messages = [
                {"tier": 1 if tier == "green" else 2, "message": f"Hi {first}! How are your classes going?", "sender": "ai"},
                {"tier": 1, "message": "Everything is fine, thank you!", "sender": "student"},
            ]
            if tier in ['red', 'amber']:
                chat_messages.append({"tier": 2, "message": f"I noticed your attendance dropped. Can I help?", "sender": "ai"})
                chat_messages.append({"tier": 2, "message": "Yes, I've been having some issues.", "sender": "student"})
            
            for msg in chat_messages:
                chat = ChatLog(
                    id=uuid.uuid4(),
                    student_id=student.id,
                    tier=msg["tier"],
                    message=msg["message"],
                    sender=msg["sender"],
                    is_escalation=False,
                    created_at=datetime.utcnow() - timedelta(hours=random.randint(1, 48))
                )
                db.add(chat)
        
        if (i + 1) % 100 == 0:
            print(f"Seeded {i + 1} students...")
            db.commit()
    
    db.commit()
    db.close()
    print("Database seeding complete with realistic correlated data!")

if __name__ == "__main__":
    seed_database()
