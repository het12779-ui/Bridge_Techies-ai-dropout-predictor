import io
import pandas as pd
from typing import Dict, Any
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db, Base, engine
from app.models.schema import (
    Student, AttendanceRecord, AcademicRecord, 
    BehaviourRecord, SocioEconomicSignal, RiskScore,
    OutcomeMetric, Intervention, ChatLog
)
from app.core.auth import require_admin
from app.scripts.generate_synthetic_data import generate_synthetic_dataset
from app.api.v1.predict import generate_student_prediction

router = APIRouter(prefix="/admin", tags=["Admin & ERP Ingestion"])

@router.post("/upload-csv")
async def upload_csv_data(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    admin_user: dict = Depends(require_admin)
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")

    try:
        content = await file.read()
        df = pd.read_csv(io.StringIO(content.decode("utf-8")))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV file: {str(e)}")

    required_cols = ["roll_number", "name", "email", "department", "batch_year"]
    for col in required_cols:
        if col not in df.columns:
            raise HTTPException(status_code=400, detail=f"Missing mandatory column in CSV: {col}")

    imported_count = 0
    for _, row in df.iterrows():
        # Check if student exists
        student = db.query(Student).filter(Student.roll_number == str(row["roll_number"])).first()
        if not student:
            student = Student(
                roll_number=str(row["roll_number"]),
                name=str(row["name"]),
                email=str(row["email"]),
                department=str(row["department"]),
                batch_year=int(row.get("batch_year", 2024)),
                family_income_bracket=int(row.get("family_income_bracket", 3)),
                first_generation=bool(row.get("first_generation", False))
            )
            db.add(student)
            db.flush()

        # Add attendance
        if "current_pct" in row:
            att = AttendanceRecord(
                student_id=student.id,
                current_pct=float(row["current_pct"]),
                absence_streak=int(row.get("absence_streak", 0)),
                monday_pattern=bool(row.get("monday_pattern", False))
            )
            db.add(att)

        # Add academic
        if "semester_gpa" in row:
            acad = AcademicRecord(
                student_id=student.id,
                semester_gpa=float(row["semester_gpa"]),
                internal_test_avg=float(row.get("internal_test_avg", 65.0)),
                backlog_count=int(row.get("backlog_count", 0)),
                grade_trend=str(row.get("grade_trend", "stable"))
            )
            db.add(acad)

        # Add behaviour
        if "lms_login_recency_days" in row:
            beh = BehaviourRecord(
                student_id=student.id,
                lms_login_recency_days=int(row["lms_login_recency_days"]),
                assignment_late_pct=float(row.get("assignment_late_pct", 0.0)),
                library_visits_monthly=int(row.get("library_visits_monthly", 5)),
                remedial_attendance_pct=float(row.get("remedial_attendance_pct", 0.0))
            )
            db.add(beh)

        # Add socio-economic
        if "fee_delay_streak" in row:
            socio = SocioEconomicSignal(
                student_id=student.id,
                fee_delay_streak=int(row["fee_delay_streak"]),
                scholarship_status=str(row.get("scholarship_status", "none")),
                commute_distance_km=float(row.get("commute_distance_km", 10.0))
            )
            db.add(socio)

        db.commit()
        # Compute AI prediction score immediately
        generate_student_prediction(student, db)
        imported_count += 1

    return {
        "status": "success",
        "message": f"Successfully processed and profiled {imported_count} student records.",
        "imported_records": imported_count
    }

@router.post("/reseed")
def reseed_database(
    count: int = 500,
    db: Session = Depends(get_db),
    admin_user: dict = Depends(require_admin)
):
    """Reseeds the database with fresh synthetic data."""
    # Clear tables
    db.query(ChatLog).delete()
    db.query(OutcomeMetric).delete()
    db.query(Intervention).delete()
    db.query(RiskScore).delete()
    db.query(SocioEconomicSignal).delete()
    db.query(BehaviourRecord).delete()
    db.query(AcademicRecord).delete()
    db.query(AttendanceRecord).delete()
    db.query(Student).delete()
    db.commit()

    df = generate_synthetic_dataset(num_records=count, seed=42)
    for _, row in df.iterrows():
        s = Student(
            id=str(row["id"]),
            roll_number=str(row["roll_number"]),
            name=str(row["name"]),
            email=str(row["email"]),
            department=str(row["department"]),
            batch_year=int(row["batch_year"]),
            family_income_bracket=int(row["family_income_bracket"]),
            first_generation=bool(row["first_generation"])
        )
        db.add(s)
        db.flush()

        att = AttendanceRecord(
            student_id=s.id,
            current_pct=float(row["current_pct"]),
            absence_streak=int(row["absence_streak"]),
            monday_pattern=bool(row["monday_pattern"])
        )
        db.add(att)

        acad = AcademicRecord(
            student_id=s.id,
            semester_gpa=float(row["semester_gpa"]),
            internal_test_avg=float(row["internal_test_avg"]),
            backlog_count=int(row["backlog_count"]),
            grade_trend=str(row["grade_trend"])
        )
        db.add(acad)

        beh = BehaviourRecord(
            student_id=s.id,
            lms_login_recency_days=int(row["lms_login_recency_days"]),
            assignment_late_pct=float(row["assignment_late_pct"]),
            library_visits_monthly=int(row["library_visits_monthly"]),
            remedial_attendance_pct=float(row["remedial_attendance_pct"])
        )
        db.add(beh)

        socio = SocioEconomicSignal(
            student_id=s.id,
            fee_delay_streak=int(row["fee_delay_streak"]),
            scholarship_status=str(row["scholarship_status"]),
            commute_distance_km=float(row["commute_distance_km"])
        )
        db.add(socio)
        db.commit()

        # Generate ML & SHAP score
        generate_student_prediction(s, db)

    return {
        "status": "success",
        "message": f"Successfully re-seeded {count} students with full 4-dimensional risk profiles."
    }
