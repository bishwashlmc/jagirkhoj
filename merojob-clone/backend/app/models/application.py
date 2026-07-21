from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime

class Application(Document):
    job_id: str
    user_id: str
    employer_id: str
    cover_letter: Optional[str] = None
    cv_url: Optional[str] = None
    status: str = "pending"  # pending, reviewed, shortlisted, accepted, rejected
    answers: list[dict] = []  # List of [{"question": "...", "answer": "..."}]
    
    # Added: Audit trail tracking list of [{"status": "...", "changed_at": "..."}]
    history: list[dict] = []  
    
    applied_at: datetime = Field(default_factory=datetime.now)

    class Settings:
        name = "applications"