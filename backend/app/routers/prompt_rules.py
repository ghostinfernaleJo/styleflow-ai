from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from app.models.models import PromptRule
from app.services.auth_service import get_current_user

router = APIRouter()

class RuleBody(BaseModel):
    level: str
    client_id: Optional[str] = None
    visual_type: Optional[str] = None
    style_rule: Optional[str] = None
    message_structure: Optional[str] = None
    text_zone_rule: Optional[str] = None
    color_rule: Optional[str] = None
    technical_rule: Optional[str] = None

class RuleUpdateBody(BaseModel):
    level: Optional[str] = None
    client_id: Optional[str] = None
    visual_type: Optional[str] = None
    style_rule: Optional[str] = None
    message_structure: Optional[str] = None
    text_zone_rule: Optional[str] = None
    color_rule: Optional[str] = None
    technical_rule: Optional[str] = None

class AssembleBody(BaseModel):
    client_id: Optional[str] = None
    visual_type: Optional[str] = None
    subject: str
    prompt_mere: Optional[str] = None

@router.get("")
async def list_rules(db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(PromptRule).where(PromptRule.user_id == u.id))
    return [{"id": str(rule.id), "level": rule.level, "client_id": str(rule.client_id) if rule.client_id else None,
             "visual_type": rule.visual_type, "style_rule": rule.style_rule} for rule in r.scalars().all()]

@router.post("", status_code=201)
async def create_rule(body: RuleBody, db=Depends(get_db), u=Depends(get_current_user)):
    rule = PromptRule(user_id=u.id, **body.model_dump())
    db.add(rule)
    await db.commit()
    return {"id": str(rule.id)}

@router.put("/{rule_id}")
async def update_rule(rule_id: str, body: RuleUpdateBody, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(PromptRule).where(PromptRule.id == rule_id, PromptRule.user_id == u.id))
    rule = r.scalar_one_or_none()
    if not rule:
        raise HTTPException(404, "Règle introuvable")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(rule, k, v)
    await db.commit()
    return {"ok": True}

@router.delete("/{rule_id}", status_code=204)
async def delete_rule(rule_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(PromptRule).where(PromptRule.id == rule_id, PromptRule.user_id == u.id))
    rule = r.scalar_one_or_none()
    if not rule:
        raise HTTPException(404, "Règle introuvable")
    await db.delete(rule)
    await db.commit()

@router.post("/assemble")
async def assemble_prompt(body: AssembleBody, db=Depends(get_db), u=Depends(get_current_user)):
    parts = []
    if body.prompt_mere: parts.append(body.prompt_mere)

    # Levels: global -> client -> type
    for lvl in ["global", "client", "type"]:
        q = select(PromptRule).where(PromptRule.user_id == u.id, PromptRule.level == lvl)
        if lvl == "client": q = q.where(PromptRule.client_id == body.client_id)
        if lvl == "type":   q = q.where(PromptRule.visual_type == body.visual_type)
        
        r = await db.execute(q)
        for rule in r.scalars().all():
            for field in ["style_rule", "message_structure", "text_zone_rule", "color_rule", "technical_rule"]:
                val = getattr(rule, field)
                if val: parts.append(val)

    parts.append(body.subject)
    final_prompt = ". ".join(p.strip().rstrip(".") for p in parts if p.strip())
    return {"prompt_final": final_prompt}
