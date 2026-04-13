import os
import httpx
import cloudinary.uploader
import asyncio

async def perform_face_swap(source_url: str, target_url: str) -> str:
    """
    Remplacer le visage dans `target_url` (l'image générée) par celui de `source_url` (l'avatar)
    en utilisant Replicate.
    Retourne la nouvelle URL ou la target_url en cas d'erreur.
    """
    token = os.getenv("REPLICATE_API_TOKEN")
    if not token:
        print("⚠️ Alerte: REPLICATE_API_TOKEN non défini. Face Swap ignoré, l'image originale est renvoyée.")
        return target_url

    try:
        import replicate
        
        print(f"🔄 Début du Face Swap via Replicate...")
        print(f"  - Source (L'Avatar) : {source_url}")
        print(f"  - Target (Le Corps) : {target_url}")

        # Exécution asynchrone pour ne pas bloquer FastAPI
        output = await asyncio.to_thread(
            replicate.run,
            "lucataco/faceswap:9a4298548422074c3f57258c5d544497314ae4112df80d116f0d2109e21d60db",
            input={
                "swap_image": source_url,   # L'avatar (le visage à coller)
                "target_image": target_url  # L'image de base générée par l'IA
            }
        )
        
        # Replicate retourne généralement une URL (ou une liste contenant l'URL)
        if isinstance(output, list) and len(output) > 0:
            result_url = str(output[0])
        else:
            result_url = str(output)

        print(f"✅ Face Swap terminé ! Résultat temporaire Replicate: {result_url}")
        
        # Les URLs Replicate expirent. On la retélécharge sur Cloudinary pour la persister.
        try:
            async with httpx.AsyncClient(timeout=45) as hc:
                resp = await hc.get(result_url)
                if resp.status_code == 200:
                    upload_result = cloudinary.uploader.upload(
                        resp.content,
                        folder="styleflow_ai/faceswaps",
                        resource_type="image"
                    )
                    final_url = upload_result.get("secure_url", result_url)
                    print(f"☁️ Image finale sauvegardée sur Cloudinary : {final_url}")
                    return final_url
        except Exception as e_cloud:
            print(f"⚠️ Erreur Cloudinary post-faceswap: {e_cloud}. On renvoie l'URL Replicate.")
            
        return result_url
    except Exception as e:
        print(f"❌ Erreur critique lors du Face Swap via Replicate: {e}")
        # On ne crashe pas, on renvoie simplement l'image générée sans le faceswap
        return target_url
