from fastapi import APIRouter, HTTPException, status
from app.models.application import Application
from app.models.job import Job
from app.models.user import User
from app.schemas.application import ApplicationCreate
from typing import List

router = APIRouter(prefix="/applications", tags=["Applications"])

# ── Apply for a Job ──
@router.post("/", response_model=dict)
async def apply_job(data: ApplicationCreate, user_id: str):
    # Check job exists
    job = await Job.get(data.job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    # Check user exists
    user = await User.get(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check already applied
    existing = await Application.find_one({
        "job_id": data.job_id,
        "user_id": user_id
    })
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied for this job"
        )

    application = Application(
        job_id=data.job_id,
        user_id=user_id,
        employer_id=job.employer_id,
        cover_letter=data.cover_letter,
        cv_url=user.cv_url
    )
    await application.insert()
    return {"message": "Application submitted successfully", "application_id": str(application.id)}
# ── Get Applied Job IDs (Job Seeker) ──
@router.get("/my/{user_id}/job-ids", response_model=List[str])
async def get_applied_job_ids(user_id: str):
    applications = await Application.find({"user_id": user_id}).to_list()
    return [app.job_id for app in applications]

# ── Get Applications for a Job (Employer) ──
@router.get("/job/{job_id}", response_model=List[dict])
async def get_job_applications(job_id: str, employer_id: str):
    job = await Job.get(job_id)
    if not job or job.employer_id != employer_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )

    applications = await Application.find({"job_id": job_id}).to_list()
    result = []
    for app in applications:
        user = await User.get(app.user_id)
        result.append({
            "id": str(app.id),
            "job_id": app.job_id,
            "user_id": app.user_id,
            "full_name": user.full_name if user else "Unknown",
            "email": user.email if user else "Unknown",
            "phone": user.phone if user else "—",
            "education": user.education if user else "—",
            "experience_years": user.experience_years if user else 0,
            "skills": user.skills if user else [],
            "cover_letter": app.cover_letter,
            "status": app.status,
            "applied_at": app.applied_at
        })
    return result

# ── Get My Applications (Job Seeker) ──
@router.get("/my/{user_id}", response_model=List[dict])
async def get_my_applications(user_id: str):
    applications = await Application.find({"user_id": user_id}).to_list()
    result = []
    for app in applications:
        job = await Job.get(app.job_id)
        result.append({
            "id": str(app.id),
            "job_id": app.job_id,
            "job_title": job.title if job else "Unknown",
            "company_name": job.company_name if job else "Unknown",
            "status": app.status,
            "cover_letter": app.cover_letter,
            "applied_at": app.applied_at
        })
    return result

# ── Update Application Status (Employer) ──
@router.put("/{application_id}", response_model=dict)
async def update_application_status(
    application_id: str,
    status: str,
    employer_id: str
):
    application = await Application.get(application_id)
    if not application:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Application not found"
        )
    if application.employer_id != employer_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized"
        )

    application.status = status
    await application.save()
    return {"message": f"Application status updated to {status}"}
