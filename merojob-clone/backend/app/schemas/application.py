from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ApplicationCreate(BaseModel):
    job_id: str
    cover_letter: Optional[str] = None
    
    # Corrected: Used lowercase 'list' to avoid typing import errors
    answers: list[dict] = [] 

class ApplicationResponse(BaseModel):
    id: str
    job_id: str
    user_id: str
    employer_id: str
    cover_letter: Optional[str] = None
    status: str
    applied_at: datetime