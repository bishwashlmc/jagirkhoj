from beanie import Document
from pydantic import EmailStr, Field
from typing import Optional
from datetime import datetime

class Employer(Document):
    company_name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    industry: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None
    website: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.now)

    class Settings:
        name = "employers"