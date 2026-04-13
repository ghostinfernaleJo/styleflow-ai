from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import cloudinary, cloudinary.uploader, cloudinary.utils
import os, json

from app.database import get_db
from app.models.models import Avatar
from app.services.auth_service import get_current_user
from app.services.nano_banana import analyze_image

router = APIRouter()

# ─── Prompt de validation du visage ───────────────────────────────────────────
VALIDATE_FACE_PROMPT = """
Analyse cette photo pour savoir si elle peut servir d'avatar visage pour une intégration IA.
Retourne UNIQUEMENT un JSON valide (sans markdown, sans backticks) :
{"is_valid": true, "has_face": true, "face_quality": "good", "reason": null}
Valide = au moins un visage humain visible. Invalide = aucun visage, image floue ou contenu inapproprié.
"""


# ─── GET /api/avatars/ ─────────────────────────────────────────────────────────
@router.get("/")
async def list_avatars(
    u=Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Retourne tous les avatars actifs de l'utilisateur."""
    result = await db.execute(
        select(Avatar)
        .where(Avatar.user_id == u.id, Avatar.is_active == True)
        .order_by(Avatar.created_at.desc())
    )
    avatars = result.scalars().all()
    return [
        {
            "id": str(a.id),
            "name": a.name,
            "image_url": a.image_url,
            "thumbnail_url": a.thumbnail_url or a.image_url,
            "created_at": a.created_at.isoformat(),
        }
        for a in avatars
    ]


# ─── POST /api/avatars/ ────────────────────────────────────────────────────────
@router.post("/", status_code=201)
async def create_avatar(
    name: str = Form(...),
    file: UploadFile = File(...),
    u=Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Upload une photo, valide le visage via Gemini (optionnel si Gemini échoue),
    sauvegarde sur Cloudinary et enregistre l'avatar en base.
    """
    if not name.strip():
        raise HTTPException(422, "Le nom de l'avatar est obligatoire.")

    contents = await file.read()
    if not contents:
        raise HTTPException(400, "Fichier vide ou illisible.")

    # 1. Validation du visage via Gemini (non-bloquante si Gemini échoue)
    validation_passed = True
    rejection_reason = None
    try:
        raw = await analyze_image(contents, file.content_type or "image/jpeg", VALIDATE_FACE_PROMPT)
        # Nettoyage du JSON
        clean = raw.strip()
        if "```" in clean:
            parts = clean.split("```")
            clean = parts[1] if len(parts) > 1 else parts[0]
            if clean.startswith("json"):
                clean = clean[4:]
        # Chercher le premier { } dans la réponse
        start = clean.find("{")
        end   = clean.rfind("}") + 1
        if start >= 0 and end > start:
            clean = clean[start:end]
        validation = json.loads(clean.strip())
        if not validation.get("is_valid", True):
            validation_passed = False
            rejection_reason = validation.get("reason", "Visage non détecté ou de mauvaise qualité.")
    except Exception as e:
        # Si Gemini n'est pas disponible ou échoue, on laisse passer
        print(f"[Avatar] Validation Gemini ignorée (erreur): {e}")

    if not validation_passed:
        raise HTTPException(
            400,
            f"Photo rejetée : {rejection_reason}"
        )

    # 2. Upload Cloudinary
    try:
        upload_result = cloudinary.uploader.upload(
            contents,
            folder=f"styleflow/avatars/{u.id}",
            resource_type="image",
        )
        image_url = upload_result["secure_url"]
        public_id = upload_result["public_id"]
    except Exception as e:
        raise HTTPException(500, f"Erreur upload image : {str(e)}")

    # 3. Génération de la miniature via URL Cloudinary
    try:
        thumbnail_url = cloudinary.utils.cloudinary_url(
            public_id,
            width=200, height=200, crop="fill", gravity="face",
            fetch_format="auto", quality="auto"
        )[0]
    except Exception:
        thumbnail_url = image_url  # fallback : même URL

    # 4. Sauvegarde en base
    avatar = Avatar(
        user_id=u.id,
        name=name.strip(),
        image_url=image_url,
        thumbnail_url=thumbnail_url,
    )
    db.add(avatar)
    await db.commit()
    await db.refresh(avatar)

    return {
        "id": str(avatar.id),
        "name": avatar.name,
        "image_url": avatar.image_url,
        "thumbnail_url": avatar.thumbnail_url,
        "created_at": avatar.created_at.isoformat(),
        "message": f"Avatar '{avatar.name}' créé avec succès ✅",
    }


# ─── DELETE /api/avatars/{avatar_id} ──────────────────────────────────────────
@router.delete("/{avatar_id}", status_code=200)
async def delete_avatar(
    avatar_id: str,
    u=Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Supprime (soft delete) un avatar de l'utilisateur."""
    result = await db.execute(
        select(Avatar).where(Avatar.id == avatar_id, Avatar.user_id == u.id)
    )
    avatar = result.scalar_one_or_none()
    if not avatar:
        raise HTTPException(404, "Avatar introuvable.")

    avatar.is_active = False
    await db.commit()
    return {"message": f"Avatar '{avatar.name}' supprimé."}
