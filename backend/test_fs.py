from app.services.face_swap import perform_face_swap
import asyncio
import os
from dotenv import load_dotenv

load_dotenv()

async def test():
    # Use generic public urls for testing Face Swap
    source_avatar_url = "https://res.cloudinary.com/demo/image/upload/w_200,h_200,c_fill,g_face/sample.jpg" # A face
    target_generated_url = "https://res.cloudinary.com/demo/image/upload/sample.jpg" # Another image
    
    print("Testing Replicate Face Swap API token...")
    print(f"Token present: {bool(os.getenv('REPLICATE_API_TOKEN'))}")
    
    try:
        res = await perform_face_swap(source_avatar_url, target_generated_url)
        print("Success! Final URL:", res)
    except Exception as e:
        print("Error during face swap test:", e)

asyncio.run(test())
