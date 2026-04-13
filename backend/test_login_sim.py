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
from app.services.auth_service import verify_password, create_access_token

async def test_login():
    email = "demo@styleflow.local"
    password = "styleflow2026"
    print(f"Testing login for: {email}")
    
    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(User).where(User.email == email))
            user = result.scalar_one_or_none()
            
            if not user:
                print("Error: User not found in DB")
                return

            print(f"User found: {user.name}")
            print(f"Stored hash: {user.password_hash}")
            
            is_valid = verify_password(password, user.password_hash)
            print(f"Password valid: {is_valid}")
            
            if is_valid:
                token = create_access_token({"sub": str(user.id)})
                print(f"Token generated for ID: {user.id}")
                
                # Simulate get_current_user
                from jose import jwt
                from app.services.auth_service import SECRET_KEY, ALGORITHM
                payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
                sub = payload.get("sub")
                print(f"Decoded sub: {sub} (type: {type(sub)})")
                
                # Test query
                import uuid
                try:
                    query_id = uuid.UUID(sub)
                    print(f"Querying with UUID: {query_id}")
                    result2 = await db.execute(select(User).where(User.id == query_id))
                    user2 = result2.scalar_one_or_none()
                    print(f"User retrieved from token: {user2.name if user2 else 'NOT FOUND'}")
                except Exception as e2:
                    print(f"Query Error: {e2}")

            print("Login simulation completed successfully")
            
    except Exception as e:
        print(f"CRITICAL ERROR: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_login())
