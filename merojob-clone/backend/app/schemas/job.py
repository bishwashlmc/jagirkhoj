from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class JobCreate(BaseModel):
    title: str
    location: str
    job_type: str
    category: str
    skills: List[str] = []
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    description: str
    deadline: datetime
    screening_questions: List[str] = [] # Added

class JobResponse(BaseModel):
    id: str
    title: str
    company_name: str
    location: str
    job_type: str
    category: str
    skills: List[str] = []
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    description: str
    deadline: datetime
    is_active: bool
    views: int
    created_at: datetime