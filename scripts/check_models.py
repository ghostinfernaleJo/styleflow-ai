# scripts/check_models.py
# Exécuter : python scripts/check_models.py
# Vérifier les modèles Google AI disponibles sur votre compte

import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
if not api_key or api_key.startswith("your_"):
    print("❌  GEMINI_API_KEY pas configurée dans .env")
    print("    Ajoutez : GEMINI_API_KEY=votre_cle_api_google")
    exit(1)

genai.configure(api_key=api_key)

TARGET_MODELS = [
    "gemini-3-pro-image-preview",
    "gemini-3.1-flash-image-preview",
    "gemini-2.5-flash-image",
    "gemini-2.5-flash",
    "gemini-3.1-pro-preview",        # migration Nano Banana Pro
    "imagen-4.0-generate-preview",   # optionnel haute résolution
]

print("=" * 60)
print("  StyleFlow AI v3.3 — Vérification des modèles Google")
print("=" * 60)
print()

available = []
try:
    for model in genai.list_models():
        for target in TARGET_MODELS:
            if target in model.name:
                available.append(model.name)
                print(f"✅  {model.name}")
                print(f"    Méthodes : {model.supported_generation_methods}")
                print()
except Exception as e:
    print(f"❌  Erreur lors de la récupération des modèles : {e}")
    exit(1)

print("\n" + "=" * 60)
print("  Modèles NON disponibles")
print("=" * 60)
for target in TARGET_MODELS:
    found = any(target in a for a in available)
    if not found:
        print(f"❌  {target}")

print("\n" + "=" * 60)
print("  Recommandation pour nano_banana.py")
print("=" * 60)

if any("gemini-3-pro-image" in a for a in available):
    print("→ NANO_BANANA_PRO = \"gemini-3-pro-image-preview\"  ✅")
elif any("gemini-3.1-pro" in a for a in available):
    print("→ NANO_BANANA_PRO = \"gemini-3.1-pro-preview\"  (migration) ✅")
elif any("gemini-3.1-flash-image" in a for a in available):
    print("→ NANO_BANANA_PRO = \"gemini-3.1-flash-image-preview\"  (fallback) ⚠️")
else:
    print("→ NANO_BANANA_PRO = \"gemini-2.5-flash-image\"  (fallback stable) ⚠️")

if any("gemini-3.1-flash-image" in a for a in available):
    print("→ NANO_BANANA_2   = \"gemini-3.1-flash-image-preview\"  ✅")
else:
    print("→ NANO_BANANA_2   non disponible — utiliser fallback")

if any("gemini-2.5-flash-image" in a for a in available):
    print("→ NANO_BANANA     = \"gemini-2.5-flash-image\"  ✅ (stable)")
else:
    print("→ NANO_BANANA     non disponible — vérifiez votre accès")

print()
