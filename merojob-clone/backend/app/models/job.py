from beanie import Document
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class Job(Document):
    title: str
    employer_id: str
    company_name: str
    location: str
    job_type: str  # full-time, part-time, freelance, internship
    category: str  # IT, Education, Finance, etc.
    skills: List[str] = []
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    description: str
    deadline: datetime
    is_active: bool = True
    views: int = 0
    screening_questions: List[str] = [] # Added: For screening questionnaires
    created_at: datetime = Field(default_factory=datetime.now)

    class Settings:
        name = "jobs"