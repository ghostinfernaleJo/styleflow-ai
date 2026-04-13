import google.generativeai as legacy_genai
import os, base64, httpx, re
from typing import Optional
import cloudinary.uploader

# Configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
legacy_genai.configure(api_key=GEMINI_API_KEY)

# ── IDs des modèles ──────────────────────────────────
MODEL_TEXT        = "gemini-1.5-flash"
MODEL_IMAGE_GEN   = "gemini-2.0-flash-exp"   # génère du texte + images via API standard
MODEL_VISION      = "gemini-1.5-flash"


def choose_engine(mode: str = "standard") -> str:
    """Sélectionne automatiquement le modèle de génération d'image."""
    return MODEL_IMAGE_GEN


def upload_to_cloudinary(image_bytes: bytes, folder: str = "styleflow_ai") -> str:
    """Upload les bytes de l'image sur Cloudinary et retourne l'URL sécurisée."""
    try:
        upload_result = cloudinary.uploader.upload(
            image_bytes,
            folder=folder,
            resource_type="image"
        )
        return upload_result.get("secure_url", "")
    except Exception as e:
        print(f"Erreur Upload Cloudinary: {e}")
        return ""


async def _download_image(url: str) -> Optional[bytes]:
    """Télécharge une image depuis une URL."""
    try:
        async with httpx.AsyncClient(timeout=10) as hc:
            resp = await hc.get(url)
            if resp.status_code == 200:
                return resp.content
    except Exception as e:
        print(f"Erreur téléchargement image {url}: {e}")
    return None


async def optimize_prompt(user_query: str) -> str:
    """
    Transforme une requête utilisateur simple en un prompt détaillé.
    Utilise Gemini Flash pour l'expansion.
    """
    system_instruction = (
        "You are an expert prompt engineer for AI image generation. "
        "Expand the user's simple request into a professional, highly detailed, "
        "and aesthetically pleasing visual prompt. Focus on: lighting, composition, "
        "color palette, and style (modern, professional, high quality). "
        "Keep the prompt in English. Return ONLY the expanded prompt text, no explanations."
    )
    try:
        response = await generate_text(f"{system_instruction}\n\nUser request: {user_query}")
        return response
    except Exception:
        return user_query


async def generate_image(
    prompt: str,
    width: int = 1024,
    height: int = 1024,
    model_id: Optional[str] = None,
    mode: str = "standard",
    photo_url: Optional[str] = None,
    reference_url: Optional[str] = None,
) -> str:
    """
    Génère une image avec Gemini 2.0 Flash (génération native d'images).
    Compatible avec les clés API Google AI Studio standard.
    """
    # 1. Optimisation du prompt
    optimized_prompt = await optimize_prompt(prompt)

    # 2. Enrichissement du prompt avec les contextes optionnels
    if reference_url:
        optimized_prompt = f"In the visual style of the provided reference image: {optimized_prompt}"
    if photo_url:
        optimized_prompt = f"The person in the provided photo must be exactly the main subject. {optimized_prompt}"

    # Détermination du ratio pour Imagen 3
    aspect_ratio = "1:1"
    if width > height:
        aspect_ratio = "16:9"
    elif height > width:
        aspect_ratio = "9:16"

    # 3. Génération via Imagen 3 (Remplace le modèle expérimental désactivé par Google)
    try:
        from google import genai
        from google.genai import types
        client = genai.Client(
            api_key=GEMINI_API_KEY,
            http_options={'api_version': 'v1alpha'}
        )

        response = client.models.generate_images(
            model="imagen-3.0-generate-001",
            prompt=optimized_prompt,
            config=types.GenerateImagesConfig(
                number_of_images=1,
                output_mime_type="image/jpeg",
                aspect_ratio=aspect_ratio,
                # note: pas de support multimodal pour imagen 3, seulement text-to-image
            )
        )

        img_bytes = None
        if response.generated_images and len(response.generated_images) > 0:
            img_bytes = response.generated_images[0].image.image_bytes

        if not img_bytes:
            raise Exception("Aucune image générée par Imagen 3.")

        # 5. Upload Cloudinary
        cloudinary_url = upload_to_cloudinary(img_bytes)
        
        # 6. Face Swap si un avatar a été fourni
        if cloudinary_url and photo_url:
            from app.services.face_swap import perform_face_swap
            cloudinary_url = await perform_face_swap(
                source_url=photo_url, 
                target_url=cloudinary_url
            )

        if cloudinary_url:
            return cloudinary_url

        # Fallback base64
        b64_data = base64.b64encode(img_bytes).decode()
        return f"data:image/jpeg;base64,{b64_data}"

    except Exception as e:
        error_msg = str(e)
        # Fallback
        try:
            return await _generate_image_fallback(optimized_prompt, photo_url=photo_url)
        except Exception as e2:
            raise Exception(f"Erreur génération image (Imagen 3): {error_msg} | Fallback: {e2}")


async def _generate_image_fallback(prompt: str, photo_url: Optional[str] = None) -> str:
    """Fallback ultime via Hugging Face (FLUX.1) si Imagen échoue pour cause de permissions API manquantes"""
    from app.services.hugging_face import generate_image_hf
    
    # 1. Génération via FLUX.1
    b64_image_url = await generate_image_hf(prompt=prompt, width=1024, height=1024)
    if not b64_image_url:
        raise Exception("Hugging Face n'a retourné aucune image.")

    # 2. Pipeline Cloudinary & Face Swap (même que Imagen)
    cloudinary_url = upload_to_cloudinary(b64_image_url)
    
    if cloudinary_url and photo_url:
        from app.services.face_swap import perform_face_swap
        cloudinary_url = await perform_face_swap(
            source_url=photo_url, 
            target_url=cloudinary_url
        )

    if cloudinary_url:
        return cloudinary_url
        
    return b64_image_url


async def analyze_image(image_bytes: bytes, mime_type: str, prompt: str) -> str:
    """Analyse une image avec Gemini 1.5 Flash."""
    model = legacy_genai.GenerativeModel(MODEL_VISION)
    image_part = {
        "mime_type": mime_type,
        "data": base64.b64encode(image_bytes).decode()
    }
    response = model.generate_content([prompt, image_part])
    return response.text.strip()


async def generate_text(prompt: str) -> str:
    """Génère du texte avec Gemini 1.5 Flash."""
    model = legacy_genai.GenerativeModel(MODEL_TEXT)
    response = model.generate_content(prompt)
    return response.text.strip()


async def chat_interact(messages: list, tools: list = None):
    """
    Envoie une série de messages (historique) à Gemini avec d'éventuels outils.
    """
    model = legacy_genai.GenerativeModel(MODEL_TEXT, tools=tools)
    response = model.generate_content(messages)
    return response
