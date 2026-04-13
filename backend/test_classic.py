import os
import requests
from dotenv import load_dotenv

load_dotenv()
hf_key = os.getenv("HUGGINGFACE_API_KEY")

def test_classic():
    url = "https://router.huggingface.co/hf-inference/models/Qwen/Qwen2.5-Coder-32B-Instruct"
    headers = {"Authorization": f"Bearer {hf_key}"}
    prompt = "<|im_start|>user\nReturn exactly this JSON: {\"a\": 1}<|im_end|>\n<|im_start|>assistant\n"
    payload = {
        "inputs": prompt,
        "parameters": {"max_new_tokens": 50, "return_full_text": False}
    }
    try:
        resp = requests.post(url, headers=headers, json=payload, timeout=10)
        print(f"Status: {resp.status_code}")
        print(resp.text)
    except Exception as e:
        print(e)

test_classic()
