from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.config import settings

async def init_db():
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.DATABASE_NAME]

    from app.models.user import User
    from app.models.employer import Employer
    from app.models.job import Job
    from app.models.application import Application

    await init_beanie(database=db, document_models=[
        User,
        Employer,
        Job,
        Application
    ])
    print("✅ Database initialized!")