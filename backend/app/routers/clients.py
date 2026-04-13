from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Optional
import cloudinary, cloudinary.uploader
import os
from app.database import get_db
from app.models.models import Client, PromptHistory
from app.services.auth_service import get_current_user

router = APIRouter()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

class ClientBody(BaseModel):
    name: str
    sector: Optional[str] = None
    color_primary:   str  = "#000000"
    color_secondary: str  = "#FFFFFF"
    color_accent:    Optional[str] = None
    font_primary:    Optional[str] = None
    font_secondary:  Optional[str] = None
    prompt_mere:     Optional[str] = None
    delivery_formats: List[str]   = ["1080x1080"]

class PromptBody(BaseModel):
    prompt: str
    source: str = "manual"

def _serialize(c):
    return {
        "id": str(c.id), "name": c.name, "sector": c.sector,
        "logo_url": c.logo_url,
        "logo_white_url": c.logo_white_url,
        "logo_black_url": c.logo_black_url,
        "color_primary": c.color_primary,
        "color_secondary": c.color_secondary,
        "color_accent": c.color_accent,
        "font_primary": c.font_primary,
        "font_secondary": c.font_secondary,
        "font_primary_url": c.font_primary_url,
        "prompt_mere": c.prompt_mere,
        "delivery_formats": c.delivery_formats,
        "created_at": c.created_at.isoformat()
    }

@router.get("/")
async def list_clients(db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.user_id == u.id))
    return [_serialize(c) for c in r.scalars().all()]

@router.post("/", status_code=201)
async def create_client(body: ClientBody,
                        db=Depends(get_db), u=Depends(get_current_user)):
    c = Client(user_id=u.id, **body.model_dump())
    db.add(c)
    await db.commit()
    await db.refresh(c)
    return _serialize(c)

@router.put("/{client_id}")
async def update_client(client_id: str, body: ClientBody,
                        db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(
        Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    for k, v in body.model_dump().items():
        setattr(c, k, v)
    await db.commit()
    return _serialize(c)

@router.delete("/{client_id}", status_code=204)
async def delete_client(client_id: str,
                        db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(
        Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    await db.delete(c)
    await db.commit()

@router.post("/{client_id}/logo")
async def upload_logo(
    client_id: str,
    role: str = Query("main", enum=["main", "white", "black"]),
    file: UploadFile = File(...),
    db=Depends(get_db), u=Depends(get_current_user)
):
    """Upload un logo : rôle main, white ou black."""
    r = await db.execute(select(Client).where(
        Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    result = cloudinary.uploader.upload(
        await file.read(),
        folder=f"styleflow/logos/{client_id}",
        public_id=f"logo_{role}", overwrite=True
    )
    if role == "main":    c.logo_url       = result["secure_url"]
    elif role == "white": c.logo_white_url = result["secure_url"]
    elif role == "black": c.logo_black_url = result["secure_url"]
    await db.commit()
    return {"logo_url": result["secure_url"], "role": role}

@router.post("/{client_id}/font")
async def upload_font(
    client_id: str,
    font_role: str = Query("primary", enum=["primary", "secondary"]),
    file: UploadFile = File(...),
    db=Depends(get_db), u=Depends(get_current_user)
):
    r = await db.execute(select(Client).where(
        Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    result = cloudinary.uploader.upload(
        await file.read(),
        folder=f"styleflow/fonts/{client_id}",
        resource_type="raw",
        public_id=f"font_{font_role}", overwrite=True
    )
    if font_role == "primary":
        c.font_primary_url = result["secure_url"]
    else:
        c.font_secondary_url = result["secure_url"]
    await db.commit()
    return {"font_url": result["secure_url"], "role": font_role}

@router.put("/{client_id}/prompt")
async def update_prompt(client_id: str, body: PromptBody,
                        db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(
        Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    if c.prompt_mere:
        hist = PromptHistory(
            client_id=c.id,
            prompt=c.prompt_mere,
            source=body.source
        )
        db.add(hist)
    c.prompt_mere = body.prompt
    await db.commit()
    return {"prompt_mere": c.prompt_mere}

@router.get("/{client_id}/prompt-history")
async def get_prompt_history(client_id: str,
                             db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(
        select(PromptHistory)
        .where(PromptHistory.client_id == client_id)
        .order_by(PromptHistory.created_at.desc())
        .limit(20)
    )
    return [{"id": str(h.id), "prompt": h.prompt,
             "source": h.source,
             "created_at": h.created_at.isoformat()}
            for h in r.scalars().all()]
