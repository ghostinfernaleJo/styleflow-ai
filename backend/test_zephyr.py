import os
import requests
from dotenv import load_dotenv

load_dotenv()
hf_key = os.getenv("HUGGINGFACE_API_KEY")

def test_zephyr():
    model = "HuggingFaceH4/zephyr-7b-beta"
    urls = [
        f"https://api-inference.huggingface.co/models/{model}",
        f"https://router.huggingface.co/hf-inference/models/{model}"
    ]
    
    headers = {"Authorization": f"Bearer {hf_key}"}
    payload = {"inputs": "Return JSON: {\"a\": 1}"}
    
    for url in urls:
        print(f"Testing {url}...")
        try:
            resp = requests.post(url, headers=headers, json=payload, timeout=10)
            print(f"Status: {resp.status_code}")
            if resp.status_code == 200:
                print("SUCCESS")
                print(resp.text)
            else:
                print(resp.text)
        except Exception as e:
            print(e)

test_zephyr()
