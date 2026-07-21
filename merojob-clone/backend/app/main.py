from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import init_db
from contextlib import asynccontextmanager
from app.routes.auth import router as auth_router
from app.routes.jobs import router as jobs_router
from app.routes.applications import router as applications_router
from app.routes.employers import router as employers_router
from app.routes.users import router as users_router
import os

# Corrected: Create the directories immediately during import time
# so that Starlette can locate the folder during instantiation.
os.makedirs("static/uploads", exist_ok=True)

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield
    print("👋 Shutting down...")

app = FastAPI(
    title="JagirKhoj Nepal API",
    description="Job portal API for Nepal | जागिर खोज नेपाल",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serves files inside the static folder (like PDFs) publicly
app.mount("/static", StaticFiles(directory="static"), name="static")

app.include_router(auth_router)
app.include_router(jobs_router)
app.include_router(applications_router)
app.include_router(employers_router)
app.include_router(users_router)

@app.get("/")
async def root():
    return {"message": "Welcome to JagirKhoj Nepal API 🇳🇵"}