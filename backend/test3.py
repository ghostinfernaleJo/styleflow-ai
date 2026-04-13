import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.database import AsyncSessionLocal

async def test():
    async with AsyncSessionLocal() as db:
        try:
            res = await db.execute(text("SELECT email, profile_photo_url FROM users LIMIT 1"))
            print("Row:", res.first())
        except Exception as e:
            print("DB ERROR:", str(e))

if __name__ == "__main__":
    asyncio.run(test())
