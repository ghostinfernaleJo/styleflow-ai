import os
import httpx
import base64
from typing import Optional

HUGGINGFACE_API_KEY = os.getenv("HUGGINGFACE_API_KEY")
# Modèle par défaut : FLUX.1-schnell (Ultra rapide et qualitatif)
DEFAULT_MODEL = "black-forest-labs/FLUX.1-schnell"

async def generate_image_hf(
    prompt: str,
    model_id: str = DEFAULT_MODEL,
    width: int = 1024,
    height: int = 1024,
) -> str:
    """
    Génère une image via l'Inference API de Hugging Face.
    Retourne le base64 data URI de l'image générée.
    """
    if not HUGGINGFACE_API_KEY:
        raise Exception("HUGGINGFACE_API_KEY non configurée dans le .env")

    # On utilise le nouveau routeur officiel
    api_url = f"https://router.huggingface.co/hf-inference/models/{model_id}"
    headers = {"Authorization": f"Bearer {HUGGINGFACE_API_KEY}"}
    
    payload = {
        "inputs": prompt,
        "parameters": {
            "width": width,
            "height": height
        }
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(api_url, headers=headers, json=payload)
        
        if response.status_code != 200:
            raise Exception(f"Erreur Hugging Face ({response.status_code}): {response.text}")
        
        # Hugging Face renvoie directement les bytes de l'image
        image_bytes = response.content
        base64_data = base64.b64encode(image_bytes).decode('utf-8')
        mime_type = response.headers.get("content-type", "image/webp")
        
        return f"data:{mime_type};base64,{base64_data}"
