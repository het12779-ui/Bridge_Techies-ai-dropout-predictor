from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://hackathon:hackathon2026@localhost:5432/dropout_predictor")

try:
    if "postgresql" in DATABASE_URL:
        import psycopg2
        engine = create_engine(DATABASE_URL)
        with engine.connect() as conn:
            pass
    else:
        engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
except Exception:
    # Graceful fallback to SQLite for local development without Postgres
    DATABASE_URL = "sqlite:///./dropout_predictor.db"
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
