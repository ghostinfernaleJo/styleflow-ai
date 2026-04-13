from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Optional
from datetime import date
import docx, openpyxl, fitz, json, io
from app.database import get_db
from app.models.models import EditorialTask, Client
from app.services.nano_banana import generate_text
from app.services.auth_service import get_current_user

router = APIRouter()

PARSE_PROMPT = """
Extrait toutes les tâches de production visuelle depuis ce document.
Retourne UNIQUEMENT un JSON valide :
[
  {{
    "title": "nom court de la tâche",
    "client_name": "nom du client ou null",
    "brief": "description détaillée du visuel à produire",
    "caption": "légende réseaux sociaux ou null",
    "visual_type": "flyer|story|carousel|thumbnail|post",
    "format": "1080x1080|1080x1920|1280x720|1080x1350|custom",
    "due_date": "YYYY-MM-DD",
    "priority": "urgent|normal|low"
  }}
]

Document :
{content}
"""


def extract_text(content: bytes, filename: str) -> str:
    fn = filename.lower()
    if fn.endswith(".docx"):
        doc = docx.Document(io.BytesIO(content))
        return "\n".join([p.text for p in doc.paragraphs if p.text.strip()])
    elif fn.endswith(".pdf"):
        doc = fitz.open(stream=content, filetype="pdf")
        return "\n".join([page.get_text() for page in doc])
    elif fn.endswith((".xlsx", ".xls")):
        wb = openpyxl.load_workbook(io.BytesIO(content), data_only=True)
        lines = []
        for sheet in wb.worksheets:
            for row in sheet.iter_rows(values_only=True):
                row_text = " | ".join([str(c) for c in row if c is not None])
                if row_text.strip(): lines.append(row_text)
        return "\n".join(lines)
    raise HTTPException(400, "Format non supporté. Utilisez .docx, .pdf ou .xlsx")


@router.post("/import/parse")
async def parse_editorial_file(
    file: UploadFile = File(...),
    u=Depends(get_current_user)
):
    content = await file.read()
    text = extract_text(content, file.filename)
    if len(text.strip()) < 50:
        raise HTTPException(400, "Document vide ou illisible")

    raw = await generate_text(PARSE_PROMPT.format(content=text[:8000]))
    try:
        if "```" in raw:
            raw = raw.split("```")[1]
            if raw.startswith("json"): raw = raw[4:]
        tasks = json.loads(raw.strip())
        return {"tasks": tasks, "count": len(tasks)}
    except Exception:
        raise HTTPException(500,
            "Erreur d'interprétation. Vérifiez la structure du document.")


class TaskImportItem(BaseModel):
    title: str
    client_name: Optional[str] = None
    brief: Optional[str] = None
    caption: Optional[str] = None
    visual_type: Optional[str] = "post"
    format: Optional[str] = "1080x1080"
    due_date: str
    priority: Optional[str] = "normal"


class ImportConfirmBody(BaseModel):
    tasks: List[TaskImportItem]


@router.post("/import/confirm", status_code=201)
async def confirm_import(
    body: ImportConfirmBody,
    db: AsyncSession = Depends(get_db),
    u=Depends(get_current_user)
):
    created = []
    for t in body.tasks:
        client_id = None
        if t.client_name:
            r = await db.execute(select(Client).where(
                Client.user_id == u.id,
                Client.name.ilike(f"%{t.client_name}%")
            ))
            c = r.scalar_one_or_none()
            if c: client_id = c.id
        try:
            due = date.fromisoformat(t.due_date)
        except Exception:
            due = date.today()

        task = EditorialTask(
            user_id=u.id, client_id=client_id,
            title=t.title, brief=t.brief, caption=t.caption,
            visual_type=t.visual_type or "post",
            format=t.format or "1080x1080",
            due_date=due, priority=t.priority or "normal",
            status="todo", source="import"
        )
        db.add(task)
        created.append(t.title)

    await db.commit()
    return {"imported": len(created), "titles": created}


@router.get("/tasks/today")
async def tasks_today(db=Depends(get_db), u=Depends(get_current_user)):
    today = date.today()

    # Marquer les tâches en retard
    late_q = await db.execute(select(EditorialTask).where(
        EditorialTask.user_id == u.id,
        EditorialTask.due_date < today,
        EditorialTask.status.in_(["todo", "late"])
    ))
    for task in late_q.scalars().all():
        task.status = "late"
    await db.commit()

    r = await db.execute(select(EditorialTask).where(
        EditorialTask.user_id == u.id,
        EditorialTask.due_date == today
    ))
    tasks = r.scalars().all()

    late_r = await db.execute(select(EditorialTask).where(
        EditorialTask.user_id == u.id,
        EditorialTask.status.in_(["todo", "late"]),
        EditorialTask.due_date < today
    ))
    late = late_r.scalars().all()

    def _s(t):
        return {
            "id": str(t.id), "title": t.title, "brief": t.brief,
            "visual_type": t.visual_type, "format": t.format,
            "due_date": t.due_date.isoformat(),
            "priority": t.priority, "status": t.status,
            "client_id": str(t.client_id) if t.client_id else None,
            "caption": t.caption
        }

    urgent = [_s(t) for t in tasks if t.priority == "urgent" and t.status != "done"]
    normal = [_s(t) for t in tasks if t.priority != "urgent" and t.status != "done"]
    done   = [_s(t) for t in tasks if t.status == "done"]

    return {
        "today": {"urgent": len(urgent), "normal": len(normal), "done": len(done)},
        "late_count": len(late),
        "tasks_urgent": urgent,
        "tasks_normal": normal,
        "tasks_done":   done,
        "tasks_late":   [_s(t) for t in late[:5]],
    }


@router.get("/tasks")
async def list_tasks(
    status: Optional[str] = None,
    client_id: Optional[str] = None,
    db=Depends(get_db), u=Depends(get_current_user)
):
    q = select(EditorialTask).where(EditorialTask.user_id == u.id)
    if status:    q = q.where(EditorialTask.status == status)
    if client_id: q = q.where(EditorialTask.client_id == client_id)
    q = q.order_by(EditorialTask.due_date.asc())
    r = await db.execute(q)
    return [{"id": str(t.id), "title": t.title, "brief": t.brief,
             "visual_type": t.visual_type, "format": t.format,
             "due_date": t.due_date.isoformat(), "priority": t.priority,
             "status": t.status,
             "client_id": str(t.client_id) if t.client_id else None}
            for t in r.scalars().all()]
