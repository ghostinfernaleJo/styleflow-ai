from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
import cloudinary, cloudinary.uploader
import os
from app.database import get_db
from app.models.models import User
from app.services.auth_service import (
    hash_password, verify_password,
    create_access_token, get_current_user
)
from app.services.credit_service import upgrade_tier


router = APIRouter()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

class RegisterBody(BaseModel):
    email: str
    password: str
    name: str

class LoginBody(BaseModel):
    email: str
    password: str

class UpgradeBody(BaseModel):
    tier: str # starter, pro


@router.post("/register", status_code=201)
async def register(body: RegisterBody, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(400, "Email déjà utilisé")
    user = User(
        email=body.email, 
        name=body.name,
        password_hash=hash_password(body.password), 
        credits=2,
        tier="free"
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return {
        "access_token": create_access_token({"sub": str(user.id)}),
        "token_type": "bearer",
        "name": user.name,
        "credits": user.credits,
        "tier": user.tier
    }


@router.post("/login")
async def login(body: LoginBody, db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(User).where(User.email == body.email))
    user = r.scalar_one_or_none()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Email ou mot de passe incorrect")
    return {
        "access_token": create_access_token({"sub": str(user.id)}),
        "token_type": "bearer",
        "name": user.name,
        "credits": user.credits,
        "tier": user.tier,
        "profile_photo_url": user.profile_photo_url
    }


@router.get("/me")
async def me(u: User = Depends(get_current_user)):
    return {
        "id": str(u.id), "email": u.email,
        "name": u.name, "credits": u.credits,
        "tier": u.tier,
        "profile_photo_url": u.profile_photo_url
    }


@router.post("/profile-photo")
async def upload_profile_photo(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    u: User = Depends(get_current_user)
):
    """
    Photo de profil globale.
    Proposée automatiquement quand une personne est détectée
    dans un visuel (Mode Cloner & Personnaliser).
    """
    contents = await file.read()
    result = cloudinary.uploader.upload(
        contents,
        folder=f"styleflow/profiles/{u.id}",
        public_id="profile",
        overwrite=True
    )
    u.profile_photo_url = result["secure_url"]
    await db.commit()
    return {"profile_photo_url": u.profile_photo_url}

@router.post("/upgrade-tier")
async def upgrade_user_tier(
    body: UpgradeBody,
    db: AsyncSession = Depends(get_db),
    u: User = Depends(get_current_user)
):
    """
    Route appelée après un paiement réussi.
    Met à jour le tier et réinitialise les crédits.
    """
    await upgrade_tier(u, body.tier, db)
    return {
        "status": "success",
        "new_tier": u.tier,
        "new_credits": u.credits
    }

