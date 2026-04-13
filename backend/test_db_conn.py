import asyncio
import sys
import os
from sqlalchemy import select
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from dotenv import load_dotenv

# Add parent dir to path
sys.path.append(os.getcwd())

load_dotenv()

from app.database import engine, AsyncSessionLocal
from app.models.models import User

async def test_conn():
    print(f"Testing connection to: {engine.url}")
    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(User).limit(1))
            users = result.scalars().all()
            print(f"Success! Users found: {len(users)}")
            for u in users:
                print(f" - {u.email} ({u.name})")
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_conn())
