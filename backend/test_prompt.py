import os
import asyncio
from dotenv import load_dotenv

load_dotenv()
hf_key = os.getenv("HUGGINGFACE_API_KEY")

prompt = """
Crée un brief complet pour un carousel sur ce sujet.
Sujet : propose moi 3 slides qui parle de marketing
Client : Agence
Secteur : Communication
Nombre de slides : 3
Style client : Style moderne et professionnel

Retourne UNIQUEMENT un JSON valide avec strictement cette structure :
{
  "title": "Titre accrocheur du carousel",
  "format": "1080x1080",
  "global_style": "Description du style graphique",
  "color_palette": ["#hex1", "#hex2"],
  "slides": [
    {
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
    }
  ]
}

Contenu engageant et professionnel pour les réseaux sociaux.
Accroche forte -> développement -> CTA clair.
Ne retourne rien d'autre que l'objet JSON complet.
"""

async def test_hub():
    from huggingface_hub import AsyncInferenceClient
    client = AsyncInferenceClient(token=hf_key)
    model_id = "Qwen/Qwen2.5-Coder-32B-Instruct"
    messages = [
        {"role": "system", "content": "You are a helpful JSON generation assistant. Return raw JSON."},
        {"role": "user", "content": prompt}
    ]
    try:
        response = await client.chat_completion(
            model=model_id,
            messages=messages,
            max_tokens=2000
        )
        print("SUCCESS")
        print(response.choices[0].message.content)
    except Exception as e:
        print("ERROR:", e)

if __name__ == "__main__":
    asyncio.run(test_hub())
