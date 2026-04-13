import sys, os
sys.path.insert(0, os.getcwd())
from dotenv import load_dotenv
load_dotenv()

import google.generativeai as genai
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

print("=== Tous les modeles listés ===")
models = list(genai.list_models())
for m in models:
    print(f"{m.name} -> {m.supported_generation_methods}")
