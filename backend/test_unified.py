import os
import requests
from dotenv import load_dotenv

load_dotenv()
hf_key = os.getenv("HUGGINGFACE_API_KEY")

def test_unified():
    url = "https://api-inference.huggingface.co/v1/chat/completions"
    headers = {"Authorization": f"Bearer {hf_key}"}
    payload = {
        "model": "mistralai/Mistral-Nemo-Instruct-2407",
        "messages": [{"role": "user", "content": "hello"}],
        "max_tokens": 10
    }
    try:
        resp = requests.post(url, headers=headers, json=payload, timeout=10)
        print(f"Status: {resp.status_code}")
        print(resp.text)
    except Exception as e:
        print(e)

test_unified()
