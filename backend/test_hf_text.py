import os
import requests
from dotenv import load_dotenv

load_dotenv()
hf_key = os.getenv("HUGGINGFACE_API_KEY")

def test_router():
    url = "https://router.huggingface.co/hf-inference/v1/chat/completions"
    headers = {"Authorization": f"Bearer {hf_key}"}
    payload = {
        "model": "Qwen/Qwen2.5-Coder-32B-Instruct",
        "messages": [{"role": "user", "content": "Return exactly this JSON: {\"hello\": \"world\"}"}],
        "max_tokens": 100
    }
    try:
        resp = requests.post(url, headers=headers, json=payload, timeout=10)
        print(f"Status: {resp.status_code}")
        print(resp.text)
    except Exception as e:
        print(e)

test_router()
