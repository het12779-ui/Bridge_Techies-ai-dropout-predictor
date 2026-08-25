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

import json
import os

from init_db import init_database

def seed_database(force_reseed=False):
    init_database()
    db = SessionLocal()
    
    if not force_reseed and db.query(Student).first():
        print("Database already seeded")
        db.close()
        return

    if force_reseed:
        print("Force re-seeding database...")
        db.query(ChatLog).delete()
        db.query(Intervention).delete()
        db.query(RiskScore).delete()
        db.query(SocioEconomicSignal).delete()
        db.query(BehaviourRecord).delete()
        db.query(AcademicRecord).delete()
        db.query(AttendanceRecord).delete()
        db.query(Student).delete()
        db.query(User).delete()
        db.commit()
    
    print("Seeding database with Batch 2026 student dataset...")
    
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
    
    # Try loading students_2026.json from root directory or parent directory
    root_json = os.path.join(os.path.dirname(__file__), "..", "students_2026.json")
    if not os.path.exists(root_json):
        root_json = "students_2026.json"

    dataset_students = []
    if os.path.exists(root_json):
        with open(root_json, "r", encoding="utf-8") as f:
            dataset_students = json.load(f)
        print(f"Loaded {len(dataset_students)} Batch 2026 student records from {root_json}")
    
    intervention_types = [
        "Academic Support", "Attendance Support", "Financial Aid", 
        "General Check-in", "Parent Meeting", "Counselling Session"
    ]
    
    if dataset_students:
        for item in dataset_students:
            student_id = uuid.uuid4()
            student = Student(
                id=student_id,
                roll_number=item["id"],
                name=item["name"],
                email=item.get("email", f"{item['name'].lower().replace(' ', '.')}@ldrphackathon.com"),
                department=item["department"],
                stream=item.get("stream", item["department"]),
                batch_year=item.get("batch", 2026),
                uploaded_at=item.get("uploadedAt", (datetime.now() - timedelta(days=1)).strftime("%d-%m-%y")),
                family_income_bracket=3,
                first_generation=False
            )
            db.add(student)
            db.flush()

            # Attendance Record
            att_pct = item.get("attendance", 75.0)
            att = AttendanceRecord(
                id=uuid.uuid4(),
                student_id=student.id,
                current_pct=att_pct,
                absence_streak=random.randint(4, 10) if att_pct < 60 else random.randint(0, 2),
                monday_pattern=att_pct < 65
            )
            db.add(att)

            # Academic Record
            cgpa = item.get("gpa", 7.0)
            backlog = item.get("backlogSubjects", 0)
            acad = AcademicRecord(
                id=uuid.uuid4(),
                student_id=student.id,
                semester_gpa=cgpa,
                internal_test_avg=round(min(10.0, max(2.0, cgpa * 10)), 1),
                backlog_count=backlog,
                grade_trend="declining" if backlog > 0 else "stable"
            )
            db.add(acad)

            # Behaviour Record
            lms_days = item.get("lmsLastLoginDaysAgo", 1)
            beh = BehaviourRecord(
                id=uuid.uuid4(),
                student_id=student.id,
                lms_login_recency_days=lms_days,
                assignment_late_pct=round(min(100.0, lms_days * 3.5), 1),
                library_visits_monthly=random.randint(0, 3) if lms_days > 10 else random.randint(5, 15),
                remedial_attendance_pct=round(random.uniform(20, 80), 1)
            )
            db.add(beh)

            # Socio-Economic Record
            fee_status = item.get("feeStatus", "Clear")
            socio = SocioEconomicSignal(
                id=uuid.uuid4(),
                student_id=student.id,
                fee_delay_streak=2 if fee_status == "Pending" else 0,
                scholarship_status="none" if fee_status == "Pending" else "active",
                commute_distance_km=round(random.uniform(5.0, 30.0), 1)
            )
            db.add(socio)

            # Risk Score Record
            tier_raw = item.get("riskLevel", "Low")
            tier_color = "red" if tier_raw == "High" else ("amber" if tier_raw == "Medium" else "green")
            risk = RiskScore(
                id=uuid.uuid4(),
                student_id=student.id,
                dp_score=item.get("dropoutProbability", 15.0),
                risk_tier=tier_color,
                explanation=item.get("riskExplanation", ""),
                engine_used=item.get("engineUsed", "Rule+ML Blend")
            )
            db.add(risk)

            # Interventions for High / Medium risk
            if tier_color in ['red', 'amber'] or random.random() < 0.15:
                rec = item.get("recommendedIntervention", {})
                int_type = rec.get("title", random.choice(intervention_types))
                status = random.choice(["contacted", "in-progress", "resolved"])
                resolved = datetime.utcnow() if status == "resolved" else None

                intervention = Intervention(
                    id=uuid.uuid4(),
                    student_id=student.id,
                    assigned_mentor_id=mentor.id,
                    intervention_type=int_type,
                    status=status,
                    notes=rec.get("action", f"Auto-generated intervention for {item['name']}."),
                    created_at=datetime.utcnow() - timedelta(days=random.randint(1, 30)),
                    resolved_at=resolved
                )
                db.add(intervention)

        db.commit()
        db.close()
        print(f"Database successfully re-seeded with {len(dataset_students)} Batch 2026 student records!")
        return

    # Fallback if json file not found: generate correlated
    for i in range(500):
        dept = random.choice(DEPARTMENTS)
        year = 2026
        first = random.choice(FIRST_NAMES)
        last = random.choice(LAST_NAMES)
        name = f"{first} {last}"
        
        data = generate_correlated_student_data()
        
        student = Student(
            id=uuid.uuid4(),
            roll_number=f"LDRP2026{dept[:3].upper()}{str(i+1).zfill(3)}",
            name=name,
            email=f"{first.lower()}.{last.lower()}{i}@ldrpi.edu",
            department=dept,
            batch_year=year,
            family_income_bracket=data["family_income"],
            first_generation=data["first_generation"]
        )
        db.add(student)
        db.flush()
        
        att = AttendanceRecord(id=uuid.uuid4(), student_id=student.id, current_pct=data["attendance"]["current_pct"], absence_streak=data["attendance"]["absence_streak"], monday_pattern=data["attendance"]["monday_pattern"])
        db.add(att)
        
        acad = AcademicRecord(id=uuid.uuid4(), student_id=student.id, semester_gpa=data["academic"]["semester_gpa"], internal_test_avg=data["academic"]["internal_test_avg"], backlog_count=data["academic"]["backlog_count"], grade_trend=data["academic"]["grade_trend"])
        db.add(acad)
        
        beh = BehaviourRecord(id=uuid.uuid4(), student_id=student.id, lms_login_recency_days=data["behaviour"]["lms_login_recency_days"], assignment_late_pct=data["behaviour"]["assignment_late_pct"], library_visits_monthly=data["behaviour"]["library_visits_monthly"], remedial_attendance_pct=data["behaviour"]["remedial_attendance_pct"])
        db.add(beh)
        
        socio = SocioEconomicSignal(id=uuid.uuid4(), student_id=student.id, fee_delay_streak=data["socio_economic"]["fee_delay_streak"], scholarship_status=data["socio_economic"]["scholarship_status"], commute_distance_km=data["socio_economic"]["commute_distance_km"])
        db.add(socio)
        
        student_dict = {"attendance": data["attendance"], "academic": data["academic"], "behaviour": data["behaviour"], "socio_economic": data["socio_economic"]}
        score, tier, explanation, engine = predict_dropout(student_dict)
        
        risk = RiskScore(id=uuid.uuid4(), student_id=student.id, dp_score=score, risk_tier=tier, explanation=explanation, engine_used=engine)
        db.add(risk)
        
    db.commit()
    db.close()
    print("Database seeding complete!")

if __name__ == "__main__":
    import sys
    force = "--force" in sys.argv or "-f" in sys.argv
    seed_database(force_reseed=force)

