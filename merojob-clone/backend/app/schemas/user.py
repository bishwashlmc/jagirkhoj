from pydantic import BaseModel, EmailStr
from typing import Optional, List
from typing import Optional, List

# Job Seeker Schemas
class UserRegister(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    full_name: str
    email: str
    phone: Optional[str] = None
    skills: List[str] = []

# Employer Schemas
class EmployerRegister(BaseModel):
    company_name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    location: Optional[str] = None
    industry: Optional[str] = None

class EmployerLogin(BaseModel):
    email: EmailStr
    password: str

class EmployerResponse(BaseModel):
    id: str
    company_name: str
    email: str
    location: Optional[str] = None
    industry: Optional[str] = None

# Token Schema
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: Optional[str] = None