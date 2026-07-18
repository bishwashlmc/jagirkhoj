from fastapi import APIRouter, HTTPException, status
from app.models.employer import Employer
from app.models.job import Job
from typing import List

router = APIRouter(prefix="/employers", tags=["Employers"])

# ── Get Employer Profile ──
@router.get("/{employer_id}", response_model=dict)
async def get_employer(employer_id: str):
    employer = await Employer.get(employer_id)
    if not employer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employer not found"
        )
    return {
        "id": str(employer.id),
        "company_name": employer.company_name,
        "email": employer.email,
        "phone": employer.phone,
        "industry": employer.industry,
        "location": employer.location,
        "description": employer.description,
        "logo_url": employer.logo_url,
        "website": employer.website
    }

# ── Get Employer's Jobs ──
@router.get("/{employer_id}/jobs", response_model=List[dict])
async def get_employer_jobs(employer_id: str):
    jobs = await Job.find({"employer_id": employer_id}).to_list()
    result = []
    for job in jobs:
        result.append({
            "id": str(job.id),
            "title": job.title,
            "location": job.location,
            "job_type": job.job_type,
            "category": job.category,
            "is_active": job.is_active,
            "views": job.views,
            "deadline": job.deadline,
            "created_at": job.created_at
        })
    return result

# ── Update Employer Profile ──
@router.put("/{employer_id}", response_model=dict)
async def update_employer(employer_id: str, data: dict):
    employer = await Employer.get(employer_id)
    if not employer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employer not found"
        )

    for key, value in data.items():
        if hasattr(employer, key) and key not in ["password", "email"]:
            setattr(employer, key, value)

    await employer.save()
    return {"message": "Profile updated successfully"}