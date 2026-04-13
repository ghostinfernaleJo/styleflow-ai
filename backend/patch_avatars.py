"""
Migration: Création de la table 'avatars'
Exécuter une seule fois : python patch_avatars.py
"""
import asyncio
from app.database import engine, Base
from app.models.models import Avatar  # noqa — force la classe à se déclarer
from sqlalchemy import text

async def run():
    async with engine.begin() as conn:
        # Création sécurisée (si la table n'existe pas encore)
        await conn.run_sync(Base.metadata.create_all)
        # Vérification
        result = await conn.execute(text(
            "SELECT EXISTS (SELECT FROM information_schema.tables "
            "WHERE table_name = 'avatars')"
        ))
        exists = result.scalar()
        if exists:
            print("✅ Table 'avatars' prête.")
        else:
            print("❌ Erreur : la table n'a pas été créée.")

asyncio.run(run())
