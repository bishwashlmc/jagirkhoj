from fastapi import APIRouter, HTTPException, status
from app.models.user import User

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