from fastapi import APIRouter, HTTPException, status
from app.models.job import Job
from app.models.employer import Employer
from app.schemas.job import JobCreate, JobResponse
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/jobs", tags=["Jobs"])

# ── Create Job (Employer only) ──
@router.post("/", response_model=dict)
async def create_job(data: JobCreate, employer_id: str):
    employer = await Employer.get(employer_id)
    if not employer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employer not found"
        )

    job = Job(
        title=data.title,
        employer_id=employer_id,
        company_name=employer.company_name,
        location=data.location,
        job_type=data.job_type,
        category=data.category,
        skills=data.skills,
        salary_min=data.salary_min,
        salary_max=data.salary_max,
        description=data.description,
        deadline=data.deadline
    )
    await job.insert()
    return {"message": "Job created successfully", "job_id": str(job.id)}

# ── Get All Jobs ──
@router.get("/", response_model=List[dict])
async def get_jobs(
    category: Optional[str] = None,
    location: Optional[str] = None,
    job_type: Optional[str] = None,
    search: Optional[str] = None
):
    query = {"is_active": True}

    if category:
        query["category"] = category
    if location:
        query["location"] = location
    if job_type:
        query["job_type"] = job_type

    jobs = await Job.find(query).to_list()

    result = []
    for job in jobs:
        result.append({
            "id": str(job.id),
            "title": job.title,
            "company_name": job.company_name,
            "location": job.location,
            "job_type": job.job_type,
            "category": job.category,
            "skills": job.skills,
            "salary_min": job.salary_min,
            "salary_max": job.salary_max,
            "deadline": job.deadline,
            "views": job.views,
            "created_at": job.created_at
        })
    return result

# ── Get Single Job ──
@router.get("/{job_id}", response_model=dict)
async def get_job(job_id: str):
    job = await Job.get(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )

    # Increment views
    job.views += 1
    await job.save()

    return {
        "id": str(job.id),
        "title": job.title,
        "company_name": job.company_name,
        "location": job.location,
        "job_type": job.job_type,
        "category": job.category,
        "skills": job.skills,
        "salary_min": job.salary_min,
        "salary_max": job.salary_max,
        "description": job.description,
        "deadline": job.deadline,
        "views": job.views,
        "created_at": job.created_at
    }

# ── Update Job ──
@router.put("/{job_id}", response_model=dict)
async def update_job(job_id: str, data: JobCreate, employer_id: str):
    job = await Job.get(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    if job.employer_id != employer_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this job"
        )

    job.title = data.title
    job.location = data.location
    job.job_type = data.job_type
    job.category = data.category
    job.skills = data.skills
    job.salary_min = data.salary_min
    job.salary_max = data.salary_max
    job.description = data.description
    job.deadline = data.deadline
    await job.save()

    return {"message": "Job updated successfully"}

# ── Delete Job ──
@router.delete("/{job_id}", response_model=dict)
async def delete_job(job_id: str, employer_id: str):
    job = await Job.get(job_id)
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    if job.employer_id != employer_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this job"
        )

    await job.delete()
    return {"message": "Job deleted successfully"}