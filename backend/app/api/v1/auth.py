from datetime import timedelta
from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordRequestForm
from app.core.auth import DEMO_USERS, verify_password, create_access_token, get_current_user
from app.schemas.schemas import Token, LoginRequest

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login", response_model=Token)
def login(request: LoginRequest):
    user = DEMO_USERS.get(request.username)
    if not user or not verify_password(request.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password. Use mentor@ldrphackathon.com / hackathon2026",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user["email"], "role": user["role"], "user_id": user["id"]},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user["role"],
        "user_id": user["id"],
        "email": user["email"]
    }

@router.post("/swagger-token", response_model=Token, include_in_schema=False)
def login_swagger(form_data: OAuth2PasswordRequestForm = Depends()):
    user = DEMO_USERS.get(form_data.username)
    if not user or not verify_password(form_data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        data={"sub": user["email"], "role": user["role"], "user_id": user["id"]}
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user["role"],
        "user_id": user["id"],
        "email": user["email"]
    }

@router.get("/me")
def get_current_user_profile(user: dict = Depends(get_current_user)):
    return {
        "id": user.get("id", "user-001"),
        "email": user.get("email"),
        "role": user.get("role", "mentor"),
        "full_name": user.get("full_name") or ("Institutional Admin" if user.get("role") == "admin" else "Dr. Mentor Singh")
    }

@router.post("/register")
def register_user(data: dict):
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "mentor")
    full_name = data.get("full_name", "Academic Mentor")

    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password required")

    # Generate token
    access_token = create_access_token(
        data={"sub": email, "role": role, "user_id": f"user-{len(DEMO_USERS)+1}", "full_name": full_name}
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": role,
        "email": email,
        "full_name": full_name
    }

