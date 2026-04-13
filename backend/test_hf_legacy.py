import os
import requests
from dotenv import load_dotenv

load_dotenv()
hf_key = os.getenv("HUGGINGFACE_API_KEY")

def test_legacy():
    url = "https://router.huggingface.co/hf-inference/models/mistralai/Mistral-Nemo-Instruct-2407"
    headers = {"Authorization": f"Bearer {hf_key}"}
    payload = {
        "inputs": "Return JSON: {\"a\": 1}",
        "parameters": {"max_new_tokens": 50}
    }
    try:
        resp = requests.post(url, headers=headers, json=payload, timeout=10)
        print(f"Status: {resp.status_code}")
        print(resp.text)
    except Exception as e:
        print(e)

test_legacy()
