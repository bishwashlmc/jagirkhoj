from beanie import Document
from typing import Optional
from datetime import datetime

class Application(Document):
    job_id: str
    user_id: str
    employer_id: str
    cover_letter: Optional[str] = None
    cv_url: Optional[str] = None
    status: str = "pending"  # pending, reviewed, accepted, rejected
    applied_at: datetime = datetime.now()

    class Settings:
        name = "applications"