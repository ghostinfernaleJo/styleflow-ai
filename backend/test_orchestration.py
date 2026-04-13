import asyncio
import os
from dotenv import load_dotenv
import cloudinary

# Charger les variables d'environnement
load_dotenv()

# Configuration Cloudinary (nécessaire pour le test)
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

from app.services.nano_banana import generate_image, optimize_prompt

async def test_full_pipeline():
    print("--- Test de l'Optimisation du Prompt ---")
    simple_prompt = "A futuristic city in Africa"
    optimized = await optimize_prompt(simple_prompt)
    print(f"Original: {simple_prompt}")
    print(f"Optimisé: {optimized}")
    
    print("\n--- Test de la Génération Imagen 3 + Cloudinary ---")
    try:
        # On utilise Imagen 3 Fast pour le test
        result_url = await generate_image(
            prompt="6 slides about digital marketing in Africa",
            width=1024,
            height=1024,
            mode="fast"
        )
        print(f"URL Retournée: {result_url}")
        if result_url.startswith("http"):
            print("SUCCÈS : L'image a été générée et uploadée sur Cloudinary !")
        else:
            print("ERREUR : L'URL retournée n'est pas une URL valide.")
            
    except Exception as e:
        print(f"ÉCHEC du test : {e}")

if __name__ == "__main__":
    asyncio.run(test_full_pipeline())
