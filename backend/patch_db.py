import asyncio
import os
from sqlalchemy import text
from app.database import engine

async def patch():
    async with engine.begin() as conn:
        print("Checking/Adding columns to users table...")
        # Note: 'IF NOT EXISTS' is not standard SQL for columns in all DBs, 
        # but PostgreSQL supports it in newer versions or we handle exceptions.
        try:
            await conn.execute(text("ALTER TABLE users ADD COLUMN tier VARCHAR(20) DEFAULT 'free'"))
            print("Added column 'tier'")
        except Exception as e:
            if "already exists" in str(e).lower():
                print("Column 'tier' already exists.")
            else:
                print(f"Error adding 'tier': {e}")

        try:
            await conn.execute(text("ALTER TABLE users ADD COLUMN last_reset_date TIMESTAMP DEFAULT NOW()"))
            print("Added column 'last_reset_date'")
        except Exception as e:
            if "already exists" in str(e).lower():
                print("Column 'last_reset_date' already exists.")
            else:
                print(f"Error adding 'last_reset_date': {e}")
                
        print("Updating credits for non-demo users...")
        await conn.execute(text("UPDATE users SET credits = 2 WHERE credits > 2 AND email NOT LIKE 'demo%@%'"))
        print("Patch completed successfully.")

if __name__ == "__main__":
    asyncio.run(patch())
