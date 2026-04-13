from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import cloudinary, cloudinary.uploader
import os
from app.database import get_db
from app.models.models import Client, ReferenceImage
from app.services.nano_banana import analyze_image, generate_text
from app.services.auth_service import get_current_user

router = APIRouter()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

ANALYSIS_PROMPT = """
Tu es un expert en direction artistique.
Analyse cette image et extrais son ADN visuel.
Retourne un prompt de génération optimisé pour Nano Banana Pro.
En anglais, 3-5 lignes, précis et utilisable directement.
Capture : palette, style, lumière, composition, typographie, ambiance.
Retourne UNIQUEMENT le prompt, sans explication ni formatage.
"""

FUSION_PROMPT = """
Tu es un expert en direction artistique.
Voici {n} analyses de visuels du même client.
Fusionne en UN SEUL prompt cohérent qui capture le style global.
En anglais, 3-5 lignes, utilisable dans Nano Banana Pro.

Analyses :
{analyses}

Retourne UNIQUEMENT le prompt fusionné.
"""


@router.post("/{client_id}/analyze")
async def analyze_reference_images(
    client_id: str,
    files: List[UploadFile] = File(...),
    db: AsyncSession = Depends(get_db),
    u=Depends(get_current_user)
):
    r = await db.execute(select(Client).where(
        Client.id == client_id, Client.user_id == u.id))
    client = r.scalar_one_or_none()
    if not client: raise HTTPException(404, "Client introuvable")
    if len(files) > 10: raise HTTPException(400, "Maximum 10 images")

    extracted_prompts = []
    saved_urls = []

    for file in files:
        contents = await file.read()
        result = cloudinary.uploader.upload(
            contents, folder=f"styleflow/references/{client_id}"
        )
        saved_urls.append(result["secure_url"])
        prompt = await analyze_image(
            contents, file.content_type, ANALYSIS_PROMPT
        )
        extracted_prompts.append(prompt)

    if len(extracted_prompts) == 1:
        final_prompt = extracted_prompts[0]
    else:
        final_prompt = await generate_text(FUSION_PROMPT.format(
            n=len(extracted_prompts),
            analyses="\n\n---\n\n".join(extracted_prompts)
        ))

    for i, url in enumerate(saved_urls):
        ref = ReferenceImage(
            client_id=client_id,
            url=url,
            extracted_prompt=extracted_prompts[i]
        )
        db.add(ref)

    await db.commit()
    return {
        "extracted_prompts": extracted_prompts,
        "suggested_prompt_mere": final_prompt,
        "image_urls": saved_urls
    }


@router.get("/{client_id}/references")
async def list_references(client_id: str,
                          db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(ReferenceImage).where(
        ReferenceImage.client_id == client_id))
    return [{"id": str(ref.id), "url": ref.url,
             "extracted_prompt": ref.extracted_prompt,
             "is_active": ref.is_active}
            for ref in r.scalars().all()]
