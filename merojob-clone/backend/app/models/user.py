from beanie import Document
from pydantic import EmailStr, Field
from typing import Optional, List
from datetime import datetime

class User(Document):
    full_name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    skills: List[str] = []
    experience_years: Optional[int] = 0
    education: Optional[str] = None
    cv_url: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.now)

    class Settings:
        name = "users"