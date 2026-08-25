import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI-Powered Academic Dropout Prediction & Intervention System"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "hackathon-secret-key-2026-sdg4-quality-education")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 # 24 hours
    
    # Dual database support: Postgres with SQLite fallback
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        f"sqlite:///{os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dropout_predictor.db')}"
    )
    
    # Agentic AI configuration
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    USE_MOCK_LLM: bool = True
    
    # SMTP / Notifications configuration
    SMTP_SERVER: str = os.getenv("SMTP_SERVER", "smtp.example.com")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", 587))
    SMTP_USERNAME: str = os.getenv("SMTP_USERNAME", "notifications@ldrphackathon.com")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "")
    MOCK_NOTIFICATIONS: bool = True

    class Config:
        case_sensitive = True
        extra = "ignore"
        env_file = ".env"

settings = Settings()
