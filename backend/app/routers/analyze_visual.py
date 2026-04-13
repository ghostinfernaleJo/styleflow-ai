from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
import cloudinary, cloudinary.uploader
import json, os
from app.services.nano_banana import analyze_image
from app.services.auth_service import get_current_user

router = APIRouter()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

ANALYZE_VISUAL_PROMPT = """
Tu es un expert en direction artistique et reverse engineering de visuels.
Analyse cette image et retourne UNIQUEMENT un JSON valide :
{
  "extracted_prompt": "prompt de génération en anglais optimisé pour Nano Banana Pro, 3-5 lignes",
  "has_person": true/false,
  "person_description": "description physique détaillée si présent, null sinon",
  "person_position": "center/left/right/full/null",
  "detected_texts": [
    {
      "role": "title/subtitle/date/venue/price/contact/cta/body",
      "content": "texte visible",
      "position": "top/center/bottom"
    }
  ],
  "has_logo": true/false,
  "logo_position": "top-left/top-right/bottom-left/bottom-right/center/null",
  "color_palette": ["#hex1", "#hex2", "#hex3"],
  "style_keywords": ["mot1", "mot2", "mot3"],
  "layout_description": "description du layout en une phrase",
  "suggested_format": "instagram_square/instagram_story/youtube_thumbnail/flyer_a4_portrait/etc"
}
"""

VALIDATE_PHOTO_PROMPT = """
Analyse cette photo et dis-moi si elle est utilisable pour intégrer
la personne dans un visuel généré par Nano Banana Pro.
Retourne UNIQUEMENT un JSON :
{
  "is_valid": true/false,
  "has_face": true/false,
  "face_quality": "good/poor/none",
  "is_frontal": true/false,
  "person_description": "description courte de la personne visible",
  "reason": "explication si invalide, null si valide"
}
Valide = visage visible, de face ou légèrement de profil, bien éclairé.
"""


@router.post("/analyze")
async def analyze_visual(
    file: UploadFile = File(...),
    u=Depends(get_current_user)
):
    """
    Analyse un visuel Pinterest.
    Extrait : prompt + personne + textes + logo + couleurs.
    """
    contents = await file.read()
    result = cloudinary.uploader.upload(
        contents, folder=f"styleflow/analysis/{u.id}"
    )
    image_url = result["secure_url"]

    raw = await analyze_image(contents, file.content_type, ANALYZE_VISUAL_PROMPT)

    try:
        if "```" in raw:
            raw = raw.split("```")[1]
            if raw.startswith("json"): raw = raw[4:]
        analysis = json.loads(raw.strip())
    except Exception:
        raise HTTPException(500, "Erreur d'analyse. Essayez avec une autre image.")

    analysis["reference_image_url"] = image_url
    return analysis


@router.post("/validate-photo")
async def validate_photo(
    file: UploadFile = File(...),
    u=Depends(get_current_user)
):
    """
    Valide une photo avant intégration dans un visuel.
    Upload sur Cloudinary seulement si valide.
    """
    contents = await file.read()
    raw = await analyze_image(contents, file.content_type, VALIDATE_PHOTO_PROMPT)

    try:
        if "```" in raw:
            raw = raw.split("```")[1]
            if raw.startswith("json"): raw = raw[4:]
        result = json.loads(raw.strip())
    except Exception:
        return {"is_valid": False, "reason": "Impossible d'analyser la photo."}

    if result.get("is_valid"):
        upload_result = cloudinary.uploader.upload(
            contents, folder=f"styleflow/photos/{u.id}"
        )
        result["photo_url"] = upload_result["secure_url"]
    else:
        result["photo_url"] = None

    return result
