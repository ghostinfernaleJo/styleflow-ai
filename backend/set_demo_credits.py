import asyncio
from sqlalchemy import text
from app.database import engine

async def set_demo_credits():
    async with engine.begin() as conn:
        print("Setting demo credits to 500...")
        await conn.execute(text("UPDATE users SET credits = 500, tier = 'pro' WHERE email = 'demo@styleflow.local'"))
        print("Done.")

if __name__ == "__main__":
    asyncio.run(set_demo_credits())
