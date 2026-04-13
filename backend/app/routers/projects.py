from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from app.models.models import Project
from app.services.auth_service import get_current_user

router = APIRouter()

class ProjectBody(BaseModel):
    client_id: str
    name: str
    description: Optional[str] = None
    status: str = "active"

def _serialize(p):
    return {
        "id": str(p.id), "name": p.name, "client_id": str(p.client_id),
        "description": p.description, "status": p.status,
        "created_at": p.created_at.isoformat()
    }

@router.get("")
async def list_projects(client_id: Optional[str] = None, db=Depends(get_db), u=Depends(get_current_user)):
    q = select(Project).where(Project.user_id == u.id)
    if client_id: q = q.where(Project.client_id == client_id)
    r = await db.execute(q)
    return [_serialize(p) for p in r.scalars().all()]

@router.post("", status_code=201)
async def create_project(body: ProjectBody, db=Depends(get_db), u=Depends(get_current_user)):
    p = Project(user_id=u.id, **body.model_dump())
    db.add(p)
    await db.commit()
    await db.refresh(p)
    return _serialize(p)

@router.delete("/{project_id}", status_code=204)
async def delete_project(project_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Project).where(Project.id == project_id, Project.user_id == u.id))
    p = r.scalar_one_or_none()
    if not p: raise HTTPException(404, "Projet introuvable")
    await db.delete(p)
    await db.commit()
