from fastapi import APIRouter, HTTPException, status, File, UploadFile # Added File, UploadFile
from app.models.user import User
import os
import shutil

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/{user_id}", response_model=dict)
async def get_user(user_id: str):
    user = await User.get(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    return {
        "id": str(user.id),
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "skills": user.skills,
        "experience_years": user.experience_years,
        "education": user.education,
        "cv_url": user.cv_url
    }

@router.put("/{user_id}", response_model=dict)
async def update_user(user_id: str, data: dict):
    user = await User.get(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    for key, value in data.items():
        if hasattr(user, key) and key not in ["password", "email"]:
            setattr(user, key, value)
    await user.save()
    return {"message": "Profile updated successfully"}

# Added: Endpoint to handle physical PDF uploads
@router.post("/upload-cv/{user_id}", response_model=dict)
async def upload_cv(user_id: str, file: UploadFile = File(...)):
    user = await User.get(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Validate file format is strictly PDF
    if not file.filename.endswith('.pdf') and file.content_type != 'application/pdf':
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF documents (.pdf) are allowed"
        )

    # Clean and save the file uniquely to the upload folder
    upload_dir = "static/uploads"
    filename = f"cv_{user_id}.pdf"
    file_path = os.path.join(upload_dir, filename)

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Build local static link
        cv_url = f"http://127.0.0.1:8000/static/uploads/{filename}"
        
        # Update user's profile URL
        user.cv_url = cv_url
        await user.save()

        return {"cv_url": cv_url, "message": "Resume uploaded successfully!"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to save document to server"
        )