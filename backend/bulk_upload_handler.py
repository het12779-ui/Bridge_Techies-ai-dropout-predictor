# backend/bulk_upload_handler.py
import csv
import io
import math
import uuid
from datetime import datetime
from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session
import models
import dp_engine

CODE_MAP = {
    "COMPUTER SCIENCE": "CSE",
    "INFORMATION TECHNOLOGY": "IT",
    "CIVIL ENGINEERING": "CIV",
    "MECHANICAL ENGINEERING": "MECH",
    "ELECTRONICS & COMM": "ECE",
    "ELECTRICAL & ELECTRONICS": "EEE",
    "CHEMICAL": "CHEM",
    "CE": "CE",
    "IT": "IT",
    "CIVIL": "CIV",
    "CIVIL ENGINEERING": "CIV",
    "MECHANICAL": "MECH",
}

def process_bulk_upload(stream: str, file_bytes: bytes, db: Session) -> dict:
    if not stream or not stream.strip():
        raise HTTPException(status_code=400, detail="Stream is required")
    
    if not file_bytes:
        raise HTTPException(status_code=400, detail="CSV file is required")

    try:
        decoded = file_bytes.decode("utf-8-sig")
    except Exception:
        decoded = file_bytes.decode("latin-1")

    reader = csv.DictReader(io.StringIO(decoded))
    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="CSV file is empty or missing headers")

    # Map column headers case-insensitively
    headers = {h.strip().lower(): h for h in reader.fieldnames if h}

    def get_val(row, aliases):
        for alias in aliases:
            low_alias = alias.lower()
            if low_alias in headers:
                val = row.get(headers[low_alias])
                if val is not None and str(val).strip() != "":
                    return str(val).strip()
        return None

    upload_date = datetime.now().strftime("%d-%m-%y")
    stream_clean = stream.strip()
    stream_code = CODE_MAP.get(stream_clean.upper(), stream_clean.upper()[:4])

    # Count existing students with this stream code to continue ID index
    existing_students = db.query(models.Student).all()
    existing_in_stream = [s for s in existing_students if stream_code in (s.roll_number or "") or stream_code in str(s.id)]
    next_index = len(existing_in_stream) + 1

    new_students = []
    
    for row in reader:
        raw_name = get_val(row, ["Name", "name", "Student Name", "student_name"])
        raw_att = get_val(row, ["Attendance", "attendance", "Attendance %", "attendance_pct"])
        raw_cgpa = get_val(row, ["CGPA", "cgpa", "GPA", "gpa"])
        raw_backlog = get_val(row, ["Backlog", "backlog", "Backlog Subjects", "backlog_subjects"]) or "0"
        raw_lms = get_val(row, ["Lms Login", "lms_login", "LMS Login", "lmsLastLoginDaysAgo", "lms_last_login_days_ago"]) or "0"
        raw_fee = get_val(row, ["Fee Structure", "fee_structure", "Fee Status", "fee_status", "Fee Default"])

        # Validate
        name_val = raw_name
        fee_val = raw_fee
        
        try:
            if not name_val or not fee_val or raw_att is None or raw_cgpa is None:
                raise ValueError()
            att_val = float(raw_att)
            cgpa_val = float(raw_cgpa)
            if math.isnan(att_val) or math.isnan(cgpa_val):
                raise ValueError()
            backlog_val = int(float(raw_backlog))
            lms_val = int(float(raw_lms))
        except Exception:
            bad_name = name_val or "unknown"
            raise HTTPException(
                status_code=400,
                detail=f'Invalid row for student "{bad_name}" — check Attendance/CGPA/Fee Structure values'
            )

        risk = dp_engine.calculate_dp(att_val, cgpa_val, backlog_val, lms_val, fee_val)

        student_id_str = f"LDRP2026{stream_code}{next_index:03d}"
        next_index += 1

        email_str = f"{name_val.lower().replace(' ', '.')}@ldrphackathon.com"

        # Create main ORM Student
        student = models.Student(
            id=student_id_str,
            roll_number=student_id_str,
            name=name_val,
            email=email_str,
            department=stream_clean,
            stream=stream_clean,
            batch_year=2026,
            uploaded_at=upload_date
        )
        db.add(student)

        # Create sub records
        att_rec = models.AttendanceRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            current_pct=att_val,
            absence_streak=4 if att_val < 60 else 0,
            monday_pattern=att_val < 65
        )
        db.add(att_rec)

        acad_rec = models.AcademicRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            semester_gpa=cgpa_val,
            internal_test_avg=round(min(10.0, max(2.0, cgpa_val * 10)), 1),
            backlog_count=backlog_val,
            grade_trend="declining" if backlog_val > 0 else "stable"
        )
        db.add(acad_rec)

        beh_rec = models.BehaviourRecord(
            id=uuid.uuid4(),
            student_id=student.id,
            lms_login_recency_days=lms_val,
            assignment_late_pct=round(min(100.0, lms_val * 3.5), 1),
            library_visits_monthly=2 if lms_val > 10 else 8,
            remedial_attendance_pct=50.0
        )
        db.add(beh_rec)

        socio_rec = models.SocioEconomicSignal(
            id=uuid.uuid4(),
            student_id=student.id,
            fee_delay_streak=2 if fee_val.lower() != "clear" else 0,
            scholarship_status="none" if fee_val.lower() != "clear" else "active",
            commute_distance_km=15.0
        )
        db.add(socio_rec)

        tier_color = "red" if risk["riskLevel"] == "High" else ("amber" if risk["riskLevel"] == "Medium" else "green")
        risk_score_rec = models.RiskScore(
            id=uuid.uuid4(),
            student_id=student.id,
            dp_score=risk["dropoutProbability"],
            risk_tier=tier_color,
            explanation=risk["riskExplanation"],
            engine_used=risk["engineUsed"]
        )
        db.add(risk_score_rec)

        student_dict = {
            "id": student_id_str,
            "student_id": student_id_str,
            "roll_number": student_id_str,
            "rollNumber": student_id_str,
            "name": name_val,
            "email": email_str,
            "department": stream_clean,
            "stream": stream_clean,
            "batch": 2026,
            "batch_year": 2026,
            "attendance": att_val,
            "attendance_pct": att_val,
            "gpa": cgpa_val,
            "cgpa": cgpa_val,
            "lmsLastLoginDaysAgo": lms_val,
            "lms_last_login_days_ago": lms_val,
            "backlogSubjects": backlog_val,
            "backlog_subjects": backlog_val,
            "feeStatus": fee_val,
            "fee_status": fee_val,
            "uploadedAt": upload_date,
            "uploaded_at": upload_date,
            "riskLevel": risk["riskLevel"],
            "risk_level": risk["riskLevel"],
            "risk_tier": tier_color,
            "riskTier": tier_color,
            "dropoutProbability": risk["dropoutProbability"],
            "dropout_probability": risk["dropoutProbability"],
            "dp_score": risk["dropoutProbability"],
            "riskExplanation": risk["riskExplanation"],
            "engineUsed": risk["engineUsed"],
            "factorBreakdown": risk["factorBreakdown"],
            "recommendedIntervention": risk["recommendedIntervention"],
            "latest_risk": {
                "dp_score": risk["dropoutProbability"],
                "risk_tier": tier_color,
                "explanation": risk["riskExplanation"],
                "engine_used": risk["engineUsed"]
            }
        }
        new_students.append(student_dict)

    db.commit()

    # Re-query all students for fresh totals
    all_students = db.query(models.Student).all()
    all_risk_scores = db.query(models.RiskScore).all()

    # Build student_id -> latest risk map
    student_risk_map = {}
    for r in all_risk_scores:
        student_risk_map[str(r.student_id)] = r

    high_risk_count = 0
    med_risk_count = 0
    pending_interventions = 0

    for s in all_students:
        r = student_risk_map.get(str(s.id))
        tier = r.risk_tier.lower() if r and r.risk_tier else "green"
        if tier == "red" or tier == "high":
            high_risk_count += 1
            pending_interventions += 1
        elif tier == "amber" or tier == "medium":
            med_risk_count += 1
            pending_interventions += 1

    summary = {
        "totalStudents": len(all_students),
        "highRisk": high_risk_count,
        "mediumRisk": med_risk_count,
        "pendingInterventions": pending_interventions,
        "newlyAdded": len(new_students),
        "stream": stream_clean,
        "uploadedAt": upload_date
    }

    return {
        "success": True,
        "summary": summary,
        "students": new_students
    }
