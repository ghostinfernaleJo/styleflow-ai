import asyncio
import os
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from dotenv import load_dotenv

load_dotenv()

from app.database import AsyncSessionLocal
from app.models.models import User
from app.services.credit_service import check_and_reset_credits, can_afford, upgrade_tier, TIER_QUOTAS

async def test_credit_system():
    async with AsyncSessionLocal() as db:
        # 1. Création d'un utilisateur de test
        test_email = "test_credits@styleflow.ai"
        r = await db.execute(select(User).where(User.email == test_email))
        user = r.scalar_one_or_none()
        
        if user:
            await db.delete(user)
            await db.commit()
            
        user = User(
            email=test_email,
            name="Test Credits",
            password_hash="fake_hash",
            credits=2, # Default pour Free
            tier="free"
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
        
        print(f"User créé : {user.email}, Tier: {user.tier}, Credits: {user.credits}")
        
        # 2. Test can_afford (OK pour 1, KO pour 5)
        print(f"Peut payer 1 crédit ? {await can_afford(user, 1, db)}")
        print(f"Peut payer 5 crédits ? {await can_afford(user, 5, db)}")
        
        # 3. Test Upgrade vers Pro
        print("\n--- Upgrade vers PRO ---")
        await upgrade_tier(user, "pro", db)
        print(f"Nouveau Tier: {user.tier}, Nouveaux Credits: {user.credits}")
        
        # 4. Test Reset Mensuel (simulation)
        print("\n--- Simulation Reset Mensuel (Usage ou Perte) ---")
        # On réduit ses crédits à 10 (il est Pro, quota=100)
        user.credits = 10
        # On recule sa date de reset de 31 jours
        from datetime import datetime, timedelta
        user.last_reset_date = datetime.utcnow() - timedelta(days=31)
        await db.commit()
        
        print(f"Avant reset: {user.credits} crédits, Last Reset: {user.last_reset_date}")
        
        # Le prochain can_afford ou check_and_reset_credits devrait le remettre à 100
        await check_and_reset_credits(user, db)
        print(f"Après reset: {user.credits} crédits (Quota Pro: {TIER_QUOTAS['pro']})")
        
        if user.credits == 100:
            print("\nSUCCÈS : Le système de crédits et de reset mensuel fonctionne parfaitement !")
        else:
            print("\nERREUR : Le reset n'a pas fonctionné comme prévu.")

if __name__ == "__main__":
    asyncio.run(test_credit_system())
