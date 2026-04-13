import asyncio
from app.routers.auth import register, RegisterBody
from app.database import AsyncSessionLocal

async def test():
    body = RegisterBody(email="demo_debug@styleflow.ai", password="test", name="Test")
    async with AsyncSessionLocal() as db:
        try:
            res = await register(body, db)
            print("Success:", res)
        except Exception as e:
            import traceback
            traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test())
