import os
import random
import uuid
import pandas as pd
import numpy as np
from datetime import datetime, date, timedelta

FIRST_NAMES = [
    "Aarav", "Aditi", "Ananya", "Aryan", "Bhavya", "Chirag", "Dev", "Diya",
    "Esha", "Gaurav", "Harsh", "Ishaan", "Jiya", "Kabir", "Kavya", "Manish",
    "Neha", "Nikhil", "Pooja", "Pranav", "Priya", "Rahul", "Rhea", "Rohan",
    "Sakshi", "Samarth", "Sneha", "Tanvi", "Utkarsh", "Varun", "Yash", "Zoya",
    "Abhishek", "Aishwarya", "Deepak", "Kiran", "Meera", "Siddharth", "Swati", "Vivek"
]

LAST_NAMES = [
    "Patel", "Shah", "Sharma", "Verma", "Mehta", "Desai", "Joshi", "Gupta",
    "Kumar", "Singh", "Trivedi", "Panchal", "Raval", "Vyas", "Chauhan", "Pandya",
    "Bhatt", "Parmar", "Gohil", "Zala", "Solanki", "Doshi", "Vora", "Modi"
]

DEPARTMENTS = [
    "Information Technology",
    "Computer Engineering",
    "Electronics & Communication",
    "Mechanical Engineering",
    "Civil Engineering"
]

DEPT_PREFIX = {
    "Information Technology": "IT",
    "Computer Engineering": "CE",
    "Electronics & Communication": "EC",
    "Mechanical Engineering": "ME",
    "Civil Engineering": "CL"
}

def generate_synthetic_dataset(num_records: int = 500, seed: int = 42) -> pd.DataFrame:
    random.seed(seed)
    np.random.seed(seed)

    records = []

    for i in range(1, num_records + 1):
        dept = random.choice(DEPARTMENTS)
        dept_code = DEPT_PREFIX[dept]
        batch_year = random.choice([2022, 2023, 2024, 2025])
        year_short = str(batch_year)[2:]
        roll_number = f"{year_short}BE{dept_code}{i:03d}"
        
        first = random.choice(FIRST_NAMES)
        last = random.choice(LAST_NAMES)
        name = f"{first} {last}"
        email = f"{first.lower()}.{last.lower()}{i}@ldrphackathon.edu.in"
        
        income_bracket = random.choices([1, 2, 3, 4, 5], weights=[0.15, 0.25, 0.35, 0.15, 0.10])[0]
        first_gen = random.choice([True, False]) if income_bracket <= 2 else random.choices([True, False], weights=[0.15, 0.85])[0]

        # Determine latent risk archetype
        # 1 = High Risk (Red ~ 20%), 2 = Moderate Risk (Amber ~ 30%), 3 = Low Risk (Green ~ 50%)
        archetype = random.choices([1, 2, 3], weights=[0.20, 0.30, 0.50])[0]

        if archetype == 1: # High Risk (Red)
            current_pct = round(random.uniform(32.0, 62.0), 1)
            absence_streak = random.randint(4, 14)
            monday_pattern = random.choices([True, False], weights=[0.7, 0.3])[0]
            
            backlog_count = random.randint(3, 7)
            semester_gpa = round(random.uniform(2.8, 5.2), 2)
            internal_test_avg = round(random.uniform(20.0, 48.0), 1)
            grade_trend = random.choices(["declining", "stable", "improving"], weights=[0.75, 0.20, 0.05])[0]

            lms_login_recency_days = random.randint(12, 40)
            assignment_late_pct = round(random.uniform(50.0, 100.0), 1)
            library_visits_monthly = random.randint(0, 3)
            remedial_attendance_pct = round(random.uniform(0.0, 35.0), 1)

            fee_delay_streak = random.randint(2, 5) if income_bracket <= 3 else random.randint(0, 2)
            scholarship_status = random.choice(["none", "delayed", "applied"])
            commute_distance_km = round(random.uniform(15.0, 55.0), 1)

            # Target probability ~ 85%
            dropped_out = random.choices([1, 0], weights=[0.85, 0.15])[0]

        elif archetype == 2: # Moderate Risk (Amber)
            current_pct = round(random.uniform(62.0, 76.0), 1)
            absence_streak = random.randint(2, 6)
            monday_pattern = random.choices([True, False], weights=[0.45, 0.55])[0]
            
            backlog_count = random.randint(1, 3)
            semester_gpa = round(random.uniform(5.0, 6.8), 2)
            internal_test_avg = round(random.uniform(45.0, 68.0), 1)
            grade_trend = random.choices(["declining", "stable", "improving"], weights=[0.40, 0.45, 0.15])[0]

            lms_login_recency_days = random.randint(4, 15)
            assignment_late_pct = round(random.uniform(20.0, 55.0), 1)
            library_visits_monthly = random.randint(2, 7)
            remedial_attendance_pct = round(random.uniform(30.0, 75.0), 1)

            fee_delay_streak = random.randint(1, 2) if income_bracket <= 2 else random.randint(0, 1)
            scholarship_status = random.choice(["applied", "active", "none"])
            commute_distance_km = round(random.uniform(8.0, 35.0), 1)

            # Target probability ~ 30%
            dropped_out = random.choices([1, 0], weights=[0.30, 0.70])[0]

        else: # Low Risk (Green)
            current_pct = round(random.uniform(78.0, 98.5), 1)
            absence_streak = random.randint(0, 2)
            monday_pattern = False
            
            backlog_count = 0 if random.random() > 0.1 else 1
            semester_gpa = round(random.uniform(7.1, 9.7), 2)
            internal_test_avg = round(random.uniform(70.0, 96.0), 1)
            grade_trend = random.choices(["improving", "stable", "declining"], weights=[0.60, 0.35, 0.05])[0]

            lms_login_recency_days = random.randint(0, 3)
            assignment_late_pct = round(random.uniform(0.0, 15.0), 1)
            library_visits_monthly = random.randint(6, 22)
            remedial_attendance_pct = 100.0 if backlog_count > 0 else 0.0

            fee_delay_streak = 0
            scholarship_status = random.choice(["active", "none"])
            commute_distance_km = round(random.uniform(2.0, 20.0), 1)

            # Target probability ~ 4%
            dropped_out = random.choices([1, 0], weights=[0.04, 0.96])[0]

        records.append({
            "id": str(uuid.uuid4()),
            "roll_number": roll_number,
            "name": name,
            "email": email,
            "department": dept,
            "batch_year": batch_year,
            "family_income_bracket": income_bracket,
            "first_generation": first_gen,
            # Attendance
            "current_pct": current_pct,
            "absence_streak": absence_streak,
            "monday_pattern": monday_pattern,
            # Academic
            "semester_gpa": semester_gpa,
            "internal_test_avg": internal_test_avg,
            "backlog_count": backlog_count,
            "grade_trend": grade_trend,
            # Behaviour
            "lms_login_recency_days": lms_login_recency_days,
            "assignment_late_pct": assignment_late_pct,
            "library_visits_monthly": library_visits_monthly,
            "remedial_attendance_pct": remedial_attendance_pct,
            # Socio-Economic
            "fee_delay_streak": fee_delay_streak,
            "scholarship_status": scholarship_status,
            "commute_distance_km": commute_distance_km,
            # Target
            "dropped_out": dropped_out
        })

    df = pd.DataFrame(records)
    return df

def save_and_seed():
    data_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data")
    os.makedirs(data_dir, exist_ok=True)
    csv_path = os.path.join(data_dir, "synthetic_students.csv")

    df = generate_synthetic_dataset(num_records=500)
    df.to_csv(csv_path, index=False)
    print(f"[Data Generator] Successfully generated 500 records and saved to {csv_path}")
    return df

if __name__ == "__main__":
    save_and_seed()
