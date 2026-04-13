from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import cloudinary, cloudinary.uploader

from app.database import get_db
from app.models.models import BrandAsset, Client
from app.services.auth_service import get_current_user

router = APIRouter()

@router.post("/{client_id}", status_code=201)
async def upload_asset(
    client_id: str,
    asset_type: str  = Form(...),
    name: str        = Form(...),
    file: UploadFile = File(...),
    db=Depends(get_db), u=Depends(get_current_user)
):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    if not r.scalar_one_or_none():
        raise HTTPException(404, "Client introuvable")
    contents = await file.read()
    result = cloudinary.uploader.upload(contents, folder=f"styleflow/assets/{client_id}")
    asset = BrandAsset(client_id=client_id, type=asset_type, name=name, url=result["secure_url"])
    db.add(asset)
    await db.commit()
    return {"url": asset.url, "name": asset.name, "type": asset.type}

@router.get("/{client_id}")
async def list_assets(client_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r0 = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    if not r0.scalar_one_or_none():
        raise HTTPException(404, "Client introuvable")
    r = await db.execute(select(BrandAsset).where(BrandAsset.client_id == client_id))
    return [{"id": str(a.id), "type": a.type, "name": a.name, "url": a.url}
            for a in r.scalars().all()]
