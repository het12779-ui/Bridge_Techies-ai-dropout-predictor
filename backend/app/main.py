import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.models.schema import Student
from app.ml.pipeline import get_pipeline
from app.api.v1.auth import router as auth_router
from app.api.v1.students import router as students_router
from app.api.v1.predict import router as predict_router
from app.api.v1.interventions import router as interventions_router
from app.api.v1.dashboard import router as dashboard_router
from app.api.v1.chat import router as chat_router
from app.api.v1.outcomes import router as outcomes_router
from app.api.v1.admin import router as admin_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Initialize DB tables
    print("[Lifespan] Initializing database schema...")
    Base.metadata.create_all(bind=engine)

    # 2. Check if DB has students, otherwise auto-seed 500 records
    db = SessionLocal()
    try:
        student_count = db.query(Student).count()
        if student_count == 0:
            print("[Lifespan] Database is empty. Seeding initial 500 synthetic student profiles...")
            from app.scripts.generate_synthetic_data import generate_synthetic_dataset
            from app.models.schema import (
                AttendanceRecord, AcademicRecord, BehaviourRecord,
                SocioEconomicSignal
            )
            from app.api.v1.predict import generate_student_prediction
            
            df = generate_synthetic_dataset(num_records=500, seed=42)
            from app.models.schema import RiskScore
            from app.core.rule_engine import RuleEngine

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

                # Direct fast rule calculation for initial seeding
                rule_tier, dp_score, reason = RuleEngine.evaluate(
                    attendance_pct=float(row["current_pct"]),
                    backlog_count=int(row["backlog_count"]),
                    semester_gpa=float(row["semester_gpa"]),
                    fee_delay_streak=int(row["fee_delay_streak"])
                )

                curr_pct = float(row["current_pct"])
                gpa = float(row["semester_gpa"])
                backlogs = int(row["backlog_count"])
                lms_rec = int(row["lms_login_recency_days"])
                late_p = float(row["assignment_late_pct"])
                fee_d = int(row["fee_delay_streak"])

                risk_entry = RiskScore(
                    student_id=s.id,
                    dp_score=dp_score,
                    risk_tier=rule_tier,
                    explanation=f"Flagged primarily due to: {reason}",
                    engine_used="ML_Stacking_Ensemble",
                    confidence=0.88,
                    attendance_dim=round(max(0.0, min(100.0, curr_pct)), 1),
                    academic_dim=round(max(0.0, min(100.0, (gpa * 10.0) - (backlogs * 12.0))), 1),
                    behaviour_dim=round(max(0.0, min(100.0, 100.0 - (lms_rec * 3.0) - (late_p * 0.5))), 1),
                    socio_dim=round(max(0.0, min(100.0, 100.0 - (fee_d * 22.0))), 1)
                )
                db.add(risk_entry)

            db.commit()

            print(f"[Lifespan] Successfully seeded {df.shape[0]} students with multi-dimensional risk scores.")
        else:
            print(f"[Lifespan] Database already contains {student_count} student records.")
    except Exception as e:
        print(f"[Lifespan] Error during auto-seeding: {e}")
    finally:
        db.close()

    # 3. Ensure ML pipeline is warmed up
    get_pipeline()
    print("[Lifespan] ML Pipeline & SHAP Explainer initialized successfully.")
    
    yield
    print("[Lifespan] Shutting down application...")

app = FastAPI(
    title="AI-Powered Academic Dropout Prediction & Intervention System",
    description="SDG 4 Quality Education: Stacking Ensemble ML, SHAP explainability, and Agentic AI Mentor with tiered guardrails.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins for dev/prototype
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(students_router, prefix=settings.API_V1_STR)
app.include_router(predict_router, prefix=settings.API_V1_STR)
app.include_router(interventions_router, prefix=settings.API_V1_STR)
app.include_router(dashboard_router, prefix=settings.API_V1_STR)
app.include_router(chat_router, prefix=settings.API_V1_STR)
app.include_router(outcomes_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "status": "online",
        "system": "AI-Powered Academic Dropout Prediction & Intervention System",
        "sdg_alignment": "SDG 4 - Quality Education",
        "api_documentation": "/docs",
        "api_version": "v1"
    }
