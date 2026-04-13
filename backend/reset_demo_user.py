import asyncio
import os
from dotenv import load_dotenv
load_dotenv()

from sqlalchemy import text
from app.database import engine
from app.services.auth_service import hash_password

async def reset_demo_user():
    h = hash_password("styleflow2026")
    print(f"Generated hash: {h}")
    async with engine.begin() as conn:
        await conn.execute(text("""
            DELETE FROM users WHERE email = 'demo@styleflow.local'
        """))
        await conn.execute(text("""
            INSERT INTO users (email, name, password_hash, credits)
            VALUES (:email, :name, :hash, :credits)
        """), {"email": "demo@styleflow.local", "name": "Agence Demo", "hash": h, "credits": 500})
    print("Demo user reset successfully")

asyncio.run(reset_demo_user())
