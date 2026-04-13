import os
import asyncio
from dotenv import load_dotenv

load_dotenv()
hf_key = os.getenv("HUGGINGFACE_API_KEY")

async def test_hub():
    from huggingface_hub import AsyncInferenceClient
    client = AsyncInferenceClient(token=hf_key)
    model_id = "Qwen/Qwen2.5-Coder-32B-Instruct"
    messages = [
        {"role": "user", "content": "Return JSON: {\"a\": 1}"}
    ]
    try:
        response = await client.chat_completion(
            model=model_id,
            messages=messages,
            max_tokens=50
        )
        print("SUCCESS")
        print(response.choices[0].message.content)
    except Exception as e:
        print("ERROR:", e)

if __name__ == "__main__":
    asyncio.run(test_hub())
