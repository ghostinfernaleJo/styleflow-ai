from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
import cloudinary, cloudinary.uploader
import os, base64, asyncio
from io import BytesIO
from app.database import get_db, AsyncSessionLocal
from app.models.models import Job, User, Client, EditorialTask
from app.services.auth_service import get_current_user
from app.services.nano_banana import choose_engine, generate_image
from app.config.formats import get_dimensions
from app.services.credit_service import can_afford, deduct_credits



router = APIRouter()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

CREDITS_MAP  = {"single": 1, "flyer": 1, "post": 1, "story": 1, "thumbnail": 2}
PHOTO_CREDIT = 1


class TextLayer(BaseModel):
    text:  str
    x:     float = 50
    y:     float = 80
    size:  int   = 40
    color: str   = "#FFFFFF"
    bold:  bool  = True
    align: str   = "center"


class CreateJobBody(BaseModel):
    client_id:           Optional[str] = None
    project_id:          Optional[str] = None
    task_id:             Optional[str] = None
    type:                str
    mode:                str = "create"
    subject:             str
    prompt_final:        Optional[str] = None
    format_key:          str = "instagram_square"
    custom_width:        Optional[int] = None
    custom_height:       Optional[int] = None
    slides_count:        int = 1
    user_texts:          List[TextLayer] = []
    smart_fields:        Dict[str, Any] = {}
    has_text_overlay:    bool = False
    reference_image_url: Optional[str] = None
    personal_photo_url:  Optional[str] = None
    custom_logo_url:     Optional[str] = None


class DuplicateBody(BaseModel):
    job_id:      str
    new_subject: Optional[str] = None


# ─────────────────────────────────────────────────────────────
# GÉNÉRATION EN BACKGROUND
# ─────────────────────────────────────────────────────────────





async def process_job_background(
    job_id: str, n: int, engine: str,
    width: int, height: int, prompt: str,
    photo_url: Optional[str] = None,
    reference_url: Optional[str] = None,
):
    """Tâche de fond : génère n images et met à jour le job."""
    uploaded_urls = []
    last_error    = None

    async with AsyncSessionLocal() as db:
        r = await db.execute(select(Job).where(Job.id == job_id))
        job = r.scalar_one_or_none()
        if not job:
            return

        for i in range(n):
            slide_prompt = prompt
            if n > 1:
                slide_prompt += f", consistent style, visual {i+1} of {n}"
            for attempt in range(3):
                try:
                    # On utilise maintenant le service d'orchestration global
                    url = await generate_image(
                        prompt=slide_prompt,
                        model_id=engine,
                        width=width,
                        height=height,
                        photo_url=photo_url,
                        reference_url=reference_url
                    )
                    if url:
                        uploaded_urls.append(url)
                        break

                except Exception as e:
                    last_error = str(e)
                    await asyncio.sleep(2 + attempt * 2)
            await asyncio.sleep(1)

        # Mise à jour du job
        job.status       = "done" if uploaded_urls else "error"
        job.result_urls  = uploaded_urls
        job.error_msg    = None if uploaded_urls else (last_error or "Génération impossible")
        job.completed_at = datetime.utcnow()

        # Remboursement si erreur
        if not uploaded_urls:
            r2 = await db.execute(select(User).where(User.id == job.user_id))
            user = r2.scalar_one_or_none()
            if user:
                # Remboursement
                user.credits += job.credits_used



        # Tâche éditoriale → done
        if uploaded_urls and job.task_id:
            r3 = await db.execute(select(EditorialTask).where(EditorialTask.id == job.task_id))
            task = r3.scalar_one_or_none()
            if task:
                task.status = "done"

        await db.commit()


# ─────────────────────────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────────────────────────

@router.post("/", status_code=202)
async def create_job(
    body: CreateJobBody,
    bg_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    u: User = Depends(get_current_user)
):
    has_photo     = bool(body.personal_photo_url)
    slides        = body.slides_count if body.type == "carousel" else 1
    credits       = CREDITS_MAP.get(body.type, 1)
    if body.type == "carousel": credits = slides
    if body.type == "thumbnail": credits = 2
    if has_photo: credits += PHOTO_CREDIT

    # 1. Vérification et Reset automatique des crédits via credit_service
    if not await can_afford(u, credits, db):
        raise HTTPException(402, 
            f"Crédits insuffisants ou quota mensuel atteint ({u.credits} dispo, {credits} requis)")


    engine = choose_engine(mode=body.mode)

    prompt_final = body.prompt_final or body.subject
    client_logo  = None

    if body.client_id:
        r = await db.execute(select(Client).where(
            Client.id == body.client_id, Client.user_id == u.id))
        c = r.scalar_one_or_none()
        if not c:
            raise HTTPException(404, "Client introuvable")
        client_logo = c.logo_url
        if not body.prompt_final and c.prompt_mere:
            prompt_final = f"{c.prompt_mere}. {body.subject}"

    logo_to_use = body.custom_logo_url or client_logo
    w, h = get_dimensions(body.format_key, body.custom_width, body.custom_height)

    job = Job(
        user_id=u.id, client_id=body.client_id,
        project_id=body.project_id, task_id=body.task_id,
        type=body.type, mode=body.mode, status="pending",
        engine=engine, prompt=body.subject,
        prompt_final=prompt_final,
        user_text=[t.model_dump() for t in body.user_texts],
        smart_fields=body.smart_fields,
        slides_count=slides, format=f"{w}x{h}",
        credits_used=credits,
        reference_image_url=body.reference_image_url,
        personal_photo_url=body.personal_photo_url,
        has_personal_photo=has_photo,
        custom_logo_url=logo_to_use,
    )
    db.add(job)
    # 2. Déduction immédiate (sera remboursée en cas d'erreur de génération)
    u.credits -= credits
    await db.commit()
    await db.refresh(job)


    # Marquer la tâche éditoriale en cours
    if body.task_id:
        r = await db.execute(select(EditorialTask).where(
            EditorialTask.id == body.task_id))
        task = r.scalar_one_or_none()
        if task:
            task.status = "in_progress"
            task.job_id = job.id
            await db.commit()

    # Lancer la génération en arrière-plan
    bg_tasks.add_task(
        process_job_background,
        str(job.id), slides, engine, w, h, prompt_final,
        body.personal_photo_url,
        body.reference_image_url,
    )

    return {
        "job_id": str(job.id), "status": "pending",
        "credits_used": credits, "credits_remaining": u.credits,
        "engine": engine
    }


@router.post("/duplicate", status_code=202)
async def duplicate_job(
    body: DuplicateBody,
    bg_tasks: BackgroundTasks,
    db=Depends(get_db), u=Depends(get_current_user)
):
    r = await db.execute(select(Job).where(
        Job.id == body.job_id, Job.user_id == u.id))
    original = r.scalar_one_or_none()
    if not original: raise HTTPException(404, "Job introuvable")
    
    # Vérification crédits pour duplication
    if not await can_afford(u, original.credits_used, db):
        raise HTTPException(402, "Crédits insuffisants pour dupliquer")


    new_prompt = body.new_subject or original.prompt
    dims = original.format.split("x")
    w, h = int(dims[0]), int(dims[1])

    job = Job(
        user_id=u.id, client_id=original.client_id,
        project_id=original.project_id,
        type=original.type, mode=original.mode,
        status="pending", engine=original.engine,
        prompt=new_prompt, prompt_final=new_prompt,
        user_text=original.user_text,
        slides_count=original.slides_count,
        format=original.format,
        credits_used=original.credits_used,
        is_duplicate=True, parent_job_id=original.id,
    )
    db.add(job)
    u.credits -= original.credits_used
    await db.commit()
    await db.refresh(job)

    bg_tasks.add_task(
        process_job_background,
        str(job.id), original.slides_count, original.engine,
        w, h, new_prompt, None, None,
    )

    return {"job_id": str(job.id), "credits_remaining": u.credits}


@router.patch("/{job_id}/annotation")
async def update_annotation(job_id: str, annotation: str,
                            db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Job).where(
        Job.id == job_id, Job.user_id == u.id))
    job = r.scalar_one_or_none()
    if not job: raise HTTPException(404, "Job introuvable")
    job.annotation = annotation
    await db.commit()
    return {"annotation": job.annotation}


@router.get("/")
async def list_jobs(
    client_id: Optional[str] = None,
    project_id: Optional[str] = None,
    db=Depends(get_db), u=Depends(get_current_user)
):
    q = select(Job).where(Job.user_id == u.id)
    if client_id:  q = q.where(Job.client_id == client_id)
    if project_id: q = q.where(Job.project_id == project_id)
    q = q.order_by(Job.created_at.desc()).limit(100)
    r = await db.execute(q)
    return [{"id": str(j.id), "type": j.type, "status": j.status,
             "prompt": j.prompt[:80], "result_urls": j.result_urls,
             "credits_used": j.credits_used, "annotation": j.annotation,
             "client_id": str(j.client_id) if j.client_id else None,
             "project_id": str(j.project_id) if j.project_id else None,
             "format": j.format, "engine": j.engine, "mode": j.mode,
             "has_personal_photo": j.has_personal_photo,
             "created_at": j.created_at.isoformat()}
            for j in r.scalars().all()]


@router.get("/{job_id}")
async def get_job(job_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Job).where(
        Job.id == job_id, Job.user_id == u.id))
    j = r.scalar_one_or_none()
    if not j: raise HTTPException(404, "Job introuvable")
    return {"id": str(j.id), "status": j.status, "type": j.type,
            "prompt": j.prompt, "prompt_final": j.prompt_final,
            "result_urls": j.result_urls, "error_msg": j.error_msg,
            "user_text": j.user_text, "slides_count": j.slides_count,
            "format": j.format, "annotation": j.annotation,
            "engine": j.engine, "mode": j.mode,
            "has_personal_photo": j.has_personal_photo,
            "client_id": str(j.client_id) if j.client_id else None,
            "project_id": str(j.project_id) if j.project_id else None}
