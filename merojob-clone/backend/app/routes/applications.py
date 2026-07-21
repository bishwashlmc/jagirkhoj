from fastapi import APIRouter, HTTPException, status
from app.models.application import Application
from app.models.job import Job
from app.models.user import User
from app.models.employer import Employer
from app.schemas.application import ApplicationCreate
from typing import List
from datetime import datetime

router = APIRouter(prefix="/applications", tags=["Applications"])

# Helper function to print high-fidelity simulated transactional email [3.2]
def simulate_outgoing_email(candidate_name: str, candidate_email: str, company_name: str, job_title: str, new_status: str, application_id: str):
    print("\n" + "="*60)
    print(" ⚡ [SIMULATED CELERY TASK QUEUE] OUTGOING TRANSACTIONAL MAIL")
    print("="*60)
    print(f" To:       {candidate_email} ({candidate_name})")
    print(f" From:     recruitment-tracker@{company_name.lower().replace(' ', '')}.com.np")
    print(f" Event:    Application ID {application_id} -> Status changed to '{new_status}'")
    print("-"*60)
    
    subject = ""
    body = ""
    
    if new_status == "reviewed":
        subject = f"Your application for {job_title} at {company_name} is under review!"
        body = f"""Dear {candidate_name},

Thank you for your interest in joining {company_name} as a {job_title}. 

This is to confirm that our hiring managers have opened and reviewed your profile credentials and attached CV. We are currently evaluating your skill set against our operational requirements. 

We will update your recruitment pipeline tracker if you are selected for the next phase.

Best regards,
The HR Acquisition Team
{company_name} Nepal
"""
    elif new_status == "shortlisted":
        meet_link = f"https://meet.google.com/abc-{''.join(application_id[-4:])}-xyz"
        subject = f"Congratulations! You are Shortlisted at {company_name} for {job_title}"
        body = f"""Dear {candidate_name},

Excellent news! Following a thorough review of your CV, we are pleased to inform you that you have been SHORTLISTED for the {job_title} opening at {company_name}.

We would like to invite you for a 30-minute video technical screening.

📅 SCHEDULE INTERVIEW:
To coordinate your session, please log into your JagirKhoj dashboard and select an available interview slot.

Generated Google Meet Link: {meet_link}

Please reply to this email or confirm your slot on the portal within 3 days.

Congratulations once again on reaching this milestone.

Best regards,
Hiring Committee
{company_name}
"""
    elif new_status == "accepted":
        subject = f"Official Offer of Employment: {job_title} at {company_name}"
        body = f"""Dear {candidate_name},

On behalf of {company_name}, we are absolutely thrilled to offer you the position of {job_title}!

We were highly impressed by your experience and your performance throughout the interview evaluation stages. We believe your skill set will be an incredible addition to our Nepalese operations.

OFFER SUMMARY:
- Role: {job_title}
- Location: Kathmandu Office
- Compensation: Details attached in formal PDF Offer Letter

Please log into your JagirKhoj profile to view the formal offer contract, sign it digitally, and upload your signed copy to begin your onboarding.

Welcome to the team!

Warmest regards,
Managing Director
{company_name} Nepal
"""
    elif new_status == "rejected":
        # Professional HR practice: Introduce the dynamic delayed reject logic
        print(" ⏳ [BACKGROUND TASK] Delaying delivery by 24 hours to preserve psychological candidate UX...")
        subject = f"Update regarding your application at {company_name}"
        body = f"""Dear {candidate_name},

Thank you for taking the time to apply and interview for the {job_title} position at {company_name}.

We had the privilege of reviewing many highly qualified applications, and unfortunately, we have decided to move forward with other candidates whose profiles more closely align with our immediate technical needs.

We were highly impressed by your credentials and will keep your profile active in our database for future openings that match your skill set.

We wish you the absolute best of luck in your career search.

Sincerely,
The Recruitment Board
{company_name} Nepal
"""

    print(f" Subject:  {subject}")
    print("-"*60)
    print(body)
    print("="*60 + "\n")

# ── Apply for a Job ──
@router.post("/", response_model=dict)
async def apply_job(data: ApplicationCreate, user_id: str):
    job = await Job.get(data.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    user = await User.get(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    existing = await Application.find_one({"job_id": data.job_id, "user_id": user_id})
    if existing:
        raise HTTPException(status_code=400, detail="You have already applied for this job")

    # Initialize Audit Trail history
    initial_history = [{
        "status": "pending",
        "changed_at": datetime.now().isoformat(),
        "notes": "Application submitted by candidate"
    }]

    application = Application(
        job_id=data.job_id,
        user_id=user_id,
        employer_id=job.employer_id,
        cover_letter=data.cover_letter,
        cv_url=user.cv_url,
        answers=data.answers,
        history=initial_history # Initial history logged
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
        raise HTTPException(status_code=403, detail="Not authorized")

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
            "answers": app.answers,
            "status": app.status,
            "history": app.history, # Return the audit trail to frontend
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
            "history": app.history, # Return status timeline to candidate dashboard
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
        raise HTTPException(status_code=404, detail="Application not found")
        
    if application.employer_id != employer_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    # Fetch User and Job details to compile transactional templates
    candidate = await User.get(application.user_id)
    job = await Job.get(application.job_id)
    
    if not candidate or not job:
         raise HTTPException(status_code=400, detail="Incomplete relational data to complete action")

    # Append new compliance event to history log [3.2]
    new_event = {
        "status": status,
        "changed_at": datetime.now().isoformat(),
        "notes": f"Status updated to '{status}' by employer"
    }
    
    application.status = status
    application.history.append(new_event) # Added to audit trail list
    await application.save()

    # Trigger async email simulator in background tasks [3.2]
    simulate_outgoing_email(
        candidate_name=candidate.full_name,
        candidate_email=candidate.email,
        company_name=job.company_name,
        job_title=job.title,
        new_status=status,
        application_id=str(application.id)
    )

    return {"message": f"Application status updated to {status}"}