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

    # 2. Check if DB has students or old dataset (e.g. 2023), auto-seed 2026 records
    db = SessionLocal()
    try:
        import json
        first_student = db.query(Student).first()
        if not first_student or first_student.batch_year != 2026 or "LDRP2026" not in first_student.roll_number:
            print("[Lifespan] Seeding 500 Batch 2026 student profiles into database...")
            from app.models.schema import (
                AttendanceRecord, AcademicRecord, BehaviourRecord,
                SocioEconomicSignal, RiskScore, Intervention, ChatLog
            )
            
            # Clear old records
            db.query(ChatLog).delete()
            db.query(Intervention).delete()
            db.query(RiskScore).delete()
            db.query(SocioEconomicSignal).delete()
            db.query(BehaviourRecord).delete()
            db.query(AcademicRecord).delete()
            db.query(AttendanceRecord).delete()
            db.query(Student).delete()
            db.commit()

            root_json = os.path.join(os.path.dirname(__file__), "..", "..", "students_2026.json")
            if not os.path.exists(root_json):
                root_json = "students_2026.json"

            dataset_students = []
            if os.path.exists(root_json):
                with open(root_json, "r", encoding="utf-8") as f:
                    dataset_students = json.load(f)

            if dataset_students:
                for item in dataset_students:
                    s = Student(
                        id=str(item["id"]),
                        roll_number=str(item["id"]),
                        name=str(item["name"]),
                        email=str(item.get("email", f"{item['name'].lower().replace(' ', '.')}@ldrphackathon.com")),
                        department=str(item["department"]),
                        batch_year=2026,
                        family_income_bracket=3,
                        first_generation=False
                    )
                    db.add(s)
                    db.flush()

                    att_pct = float(item.get("attendance", 75.0))
                    att = AttendanceRecord(
                        student_id=s.id,
                        current_pct=att_pct,
                        absence_streak=4 if att_pct < 60 else 0,
                        monday_pattern=att_pct < 65
                    )
                    db.add(att)

                    cgpa = float(item.get("gpa", 7.0))
                    backlog = int(item.get("backlogSubjects", 0))
                    acad = AcademicRecord(
                        student_id=s.id,
                        semester_gpa=cgpa,
                        internal_test_avg=round(min(10.0, max(2.0, cgpa * 10)), 1),
                        backlog_count=backlog,
                        grade_trend="declining" if backlog > 0 else "stable"
                    )
                    db.add(acad)

                    lms_days = int(item.get("lmsLastLoginDaysAgo", 1))
                    beh = BehaviourRecord(
                        student_id=s.id,
                        lms_login_recency_days=lms_days,
                        assignment_late_pct=round(min(100.0, lms_days * 3.5), 1),
                        library_visits_monthly=2 if lms_days > 10 else 8,
                        remedial_attendance_pct=50.0
                    )
                    db.add(beh)

                    fee_status = item.get("feeStatus", "Clear")
                    socio = SocioEconomicSignal(
                        student_id=s.id,
                        fee_delay_streak=2 if fee_status == "Pending" else 0,
                        scholarship_status="none" if fee_status == "Pending" else "active",
                        commute_distance_km=15.0
                    )
                    db.add(socio)

                    tier_raw = item.get("riskLevel", "Low")
                    tier_color = "Red" if tier_raw == "High" else ("Amber" if tier_raw == "Medium" else "Green")
                    
                    risk_entry = RiskScore(
                        student_id=s.id,
                        dp_score=float(item.get("dropoutProbability", 15.0)),
                        risk_tier=tier_color,
                        explanation=str(item.get("riskExplanation", "")),
                        engine_used=str(item.get("engineUsed", "Rule+ML Blend")),
                        confidence=0.88,
                        attendance_dim=float(item.get("riskDimensions", {}).get("attendance", att_pct)),
                        academic_dim=float(item.get("riskDimensions", {}).get("academic", cgpa * 10)),
                        behaviour_dim=float(item.get("riskDimensions", {}).get("behaviour", 80.0)),
                        socio_dim=float(item.get("riskDimensions", {}).get("socioEco", 85.0))
                    )
                    db.add(risk_entry)

                db.commit()
                print(f"[Lifespan] Successfully seeded {len(dataset_students)} Batch 2026 students.")
        else:
            print(f"[Lifespan] Database already contains 2026 records ({db.query(Student).count()} students).")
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
