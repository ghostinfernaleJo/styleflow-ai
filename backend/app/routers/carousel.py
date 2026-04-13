from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import cloudinary, cloudinary.uploader
import json, os
from app.database import get_db
from app.models.models import CarouselTemplate, Client
from app.services.nano_banana import analyze_image, generate_text
from app.services.auth_service import get_current_user

router = APIRouter()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

ANALYZE_TEMPLATE_PROMPT = """
Analyse chaque slide de ce carousel et retourne UNIQUEMENT un JSON :
{
  "style_prompt": "prompt de génération en anglais pour le style global",
  "color_palette": ["#hex1", "#hex2", "#hex3"],
  "dimensions": "1080x1080",
  "slides": [
    {
      "index": 1,
      "layout": "full_image|solid_background|split",
      "background_color": "#hex",
      "has_image": true/false,
      "watermark": "texte filigrane ou null",
      "zones": {
        "image":  {"x": 0,  "y": 0,  "w": 100, "h": 100},
        "title":  {"x": 10, "y": 5,  "w": 80,  "h": 15},
        "text":   {"x": 10, "y": 55, "w": 80,  "h": 30},
        "logo":   {"x": 5,  "y": 88, "w": 15,  "h": 8}
      }
    }
  ]
}
x, y, w, h sont des pourcentages (0-100).
"""

PARSE_BRIEF_PROMPT = """
Extrait la structure depuis ce brief carousel.
Retourne UNIQUEMENT un JSON :
{{
  "title": "titre de la série",
  "format": "1080x1080",
  "global_style": "description du style",
  "color_palette": ["#hex1", "#hex2"],
  "slides": [
    {{
      "index": 1,
      "role": "cover|point|cta|intro",
      "layout": "full_image|solid_background|split",
      "background": "#hex ou nom couleur",
      "watermark": "texte ou null",
      "title": "texte du titre",
      "subtitle": "texte ou null",
      "body": "texte principal ou null",
      "cta_bottom": "texte CTA bas ou null",
      "image_subject": "description en anglais pour générer le fond, null si fond uni",
      "inspiration_image_url": null
    }}
  ]
}}

Brief :
{brief}
"""

GENERATE_BRIEF_PROMPT = """
Crée un brief complet pour un carousel sur ce sujet.
Sujet : {subject}
Client : {client_name}
Secteur : {sector}
Nombre de slides : {slides_count}
Style client : {prompt_mere}

Retourne UNIQUEMENT un JSON valide avec strictement cette structure :
{{
  "title": "Titre accrocheur du carousel",
  "format": "1080x1080",
  "global_style": "Description du style graphique",
  "color_palette": ["#hex1", "#hex2"],
  "slides": [
    {{
      "index": 1,
      "role": "cover|point|cta",
      "layout": "full_image|solid_background",
      "background": "#hex ou nom de couleur",
      "watermark": "texte ou null",
      "title": "Texte du titre",
      "subtitle": "Sous-titre ou null",
      "body": "Texte principal ou null",
      "cta_bottom": "Texte CTA bas ou null",
      "image_subject": "Description en anglais pour générer le fond par l'IA, mettre null si le fond est solid_background"
    }}
  ]
}}

Contenu engageant et professionnel pour les réseaux sociaux.
Accroche forte → développement → CTA clair.
Ne retourne rien d'autre que l'objet JSON complet.
"""


class ParseBriefBody(BaseModel):
    brief_text: str


class GenerateBriefBody(BaseModel):
    subject: str
    client_id: Optional[str] = None
    slides_count: int = 8


class SaveTemplateBody(BaseModel):
    name: str
    client_id: Optional[str] = None
    slides: List[Dict[str, Any]]
    style_prompt: Optional[str] = None
    color_palette: Optional[List[str]] = None
    dimensions: str = "1080x1080"


def _parse_json_response(raw: str) -> dict:
    """Extrait JSON depuis une réponse Gemini (avec ou sans code fences)."""
    if "```" in raw:
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


@router.post("/analyze-template")
async def analyze_carousel_template(
    files: List[UploadFile] = File(...),
    u=Depends(get_current_user)
):
    if len(files) > 12:
        raise HTTPException(400, "Maximum 12 slides")

    preview_urls = []
    first_contents = None
    first_mime = None

    for i, file in enumerate(files):
        contents = await file.read()
        if i == 0:
            first_contents = contents
            first_mime = file.content_type
        result = cloudinary.uploader.upload(
            contents, folder=f"styleflow/carousel_refs/{u.id}"
        )
        preview_urls.append(result["secure_url"])

    raw = await analyze_image(
        first_contents, first_mime, ANALYZE_TEMPLATE_PROMPT
    )

    try:
        template_data = _parse_json_response(raw)
    except Exception:
        raise HTTPException(500, "Erreur d'analyse du carousel.")

    template_data["preview_urls"] = preview_urls
    template_data["slides_count"] = len(files)
    template_data["note"] = "Positions estimées ±5%. Ajustez si nécessaire."
    return template_data


@router.post("/parse-brief")
async def parse_carousel_brief(body: ParseBriefBody, u=Depends(get_current_user)):
    raw = await generate_text(PARSE_BRIEF_PROMPT.format(brief=body.brief_text))
    try:
        return _parse_json_response(raw)
    except Exception:
        raise HTTPException(500, "Erreur de parsing du brief.")


@router.post("/generate-brief")
async def generate_carousel_brief(
    body: GenerateBriefBody,
    db: AsyncSession = Depends(get_db),
    u=Depends(get_current_user)
):
    client_name = "Agence"
    sector      = "Communication"
    prompt_mere = "Style moderne et professionnel"

    if body.client_id:
        r = await db.execute(select(Client).where(
            Client.id == body.client_id, Client.user_id == u.id))
        c = r.scalar_one_or_none()
        if c:
            client_name = c.name
            sector      = c.sector or sector
            prompt_mere = c.prompt_mere or prompt_mere

    raw = await generate_text(GENERATE_BRIEF_PROMPT.format(
        subject=body.subject, client_name=client_name,
        sector=sector, slides_count=body.slides_count,
        prompt_mere=prompt_mere
    ))
    try:
        return _parse_json_response(raw)
    except Exception:
        raise HTTPException(500, "Erreur de génération du brief.")


@router.post("/templates", status_code=201)
async def save_template(
    body: SaveTemplateBody,
    db: AsyncSession = Depends(get_db),
    u=Depends(get_current_user)
):
    template = CarouselTemplate(
        user_id=u.id, client_id=body.client_id,
        name=body.name, slides=body.slides,
        style_prompt=body.style_prompt,
        color_palette=body.color_palette,
        dimensions=body.dimensions
    )
    db.add(template)
    await db.commit()
    await db.refresh(template)
    return {"id": str(template.id), "name": template.name}


@router.get("/templates")
async def list_templates(
    client_id: Optional[str] = None,
    db=Depends(get_db), u=Depends(get_current_user)
):
    q = select(CarouselTemplate).where(CarouselTemplate.user_id == u.id)
    if client_id: q = q.where(CarouselTemplate.client_id == client_id)
    r = await db.execute(q)
    return [{"id": str(t.id), "name": t.name,
             "client_id": str(t.client_id) if t.client_id else None,
             "dimensions": t.dimensions,
             "slides_count": len(t.slides),
             "preview_urls": t.preview_urls}
            for t in r.scalars().all()]
