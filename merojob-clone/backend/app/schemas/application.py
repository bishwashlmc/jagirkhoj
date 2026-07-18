from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ApplicationCreate(BaseModel):
    job_id: str
    cover_letter: Optional[str] = None

class ApplicationResponse(BaseModel):
    id: str
    job_id: str
    user_id: str
    employer_id: str
    cover_letter: Optional[str] = None
    status: str
    applied_at: datetime