from fastapi import APIRouter, HTTPException, status
from app.models.user import User
from app.models.employer import Employer
from app.schemas.user import (
    UserRegister, UserLogin, UserResponse,
    EmployerRegister, EmployerLogin, EmployerResponse,
    Token
)
from app.utils.auth import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])

# ── Job Seeker Register ──
@router.post("/jobseeker/register", response_model=Token)
async def register_jobseeker(data: UserRegister):
    existing = await User.find_one({"email": data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    user = User(
        full_name=data.full_name,
        email=data.email,
        password=hash_password(data.password),
        phone=data.phone
    )
    await user.insert()

    token = create_access_token({"sub": str(user.id), "role": "jobseeker"})
    return {"access_token": token, "token_type": "bearer", "role": "jobseeker", "user_id": str(user.id)}

# ── Job Seeker Login ──
@router.post("/jobseeker/login", response_model=Token)
async def login_jobseeker(data: UserLogin):
    user = await User.find_one({"email": data.email})
    if not user or not verify_password(data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    token = create_access_token({"sub": str(user.id), "role": "jobseeker"})
    return {"access_token": token, "token_type": "bearer", "role": "jobseeker", "user_id": str(user.id)}

# ── Employer Register ──
@router.post("/employer/register", response_model=Token)
async def register_employer(data: EmployerRegister):
    existing = await Employer.find_one({"email": data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    employer = Employer(
        company_name=data.company_name,
        email=data.email,
        password=hash_password(data.password),
        phone=data.phone,
        location=data.location,
        industry=data.industry
    )
    await employer.insert()

    token = create_access_token({"sub": str(employer.id), "role": "employer"})
    return {"access_token": token, "token_type": "bearer", "role": "employer", "user_id": str(employer.id)}

# ── Employer Login ──
@router.post("/employer/login", response_model=Token)
async def login_employer(data: EmployerLogin):
    employer = await Employer.find_one({"email": data.email})
    if not employer or not verify_password(data.password, employer.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    token = create_access_token({"sub": str(employer.id), "role": "employer"})
    return {"access_token": token, "token_type": "bearer", "role": "employer", "user_id": str(employer.id)}