from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.models import User

# Configuration des Quotas (Reset Mensuel)
TIER_QUOTAS = {
    "free": 2,
    "starter": 30,
    "pro": 500
}


def get_quota(tier: str) -> int:
    """Retourne le quota mensuel pour un tier donné."""
    return TIER_QUOTAS.get(tier.lower(), 2)

async def check_and_reset_credits(user: User, db: AsyncSession):
    """
    Vérifie si un mois s'est écoulé depuis le dernier reset.
    Si oui, réinitialise les crédits selon le tier (pas de report).
    """
    now = datetime.utcnow()
    # Si plus de 30 jours (ou un mois) se sont écoulés
    if user.last_reset_date is None or (now - user.last_reset_date) >= timedelta(days=30):
        user.credits = get_quota(user.tier)
        user.last_reset_date = now
        await db.commit()
        await db.refresh(user)

async def can_afford(user: User, cost: int, db: AsyncSession) -> bool:
    """
    Vérifie si l'utilisateur a assez de crédits.
    Déclenche aussi le reset automatique si nécessaire.
    """
    await check_and_reset_credits(user, db)
    return user.credits >= cost

async def deduct_credits(user: User, amount: int, db: AsyncSession):
    """Déduit les crédits après une opération réussie."""
    user.credits -= amount
    if user.credits < 0:
        user.credits = 0
    await db.commit()
    await db.refresh(user)

async def upgrade_tier(user: User, new_tier: str, db: AsyncSession):
    """
    Change le tier de l'utilisateur et lui donne ses nouveaux crédits immédiatement.
    Utile après un paiement réussi.
    """
    if new_tier.lower() in TIER_QUOTAS:
        user.tier = new_tier.lower()
        user.credits = get_quota(user.tier)
        user.last_reset_date = datetime.utcnow()
        await db.commit()
        await db.refresh(user)
