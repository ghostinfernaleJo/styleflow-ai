from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
from app.models.models import Client, EditorialTask # Added import
from app.services.nano_banana import chat_interact
from sqlalchemy import select # Added import
from sqlalchemy.ext.asyncio import AsyncSession # Added import
from app.database import get_db
from app.services.auth_service import get_current_user

router = APIRouter()

# --- Définition des outils (Tools) pour Gemini ---

def show_client_selector():
    """Affiche une interface permettant à l'utilisateur de sélectionner l'un de ses clients/marques."""
    return "Interface de sélection affichée."

def suggest_carousel_brief(subject: str, slides_count: int, format_key: str = "instagram_square"):
    """
    Au lieu de générer le brief immédiatement, propose de générer un brief interactif dans le chat.
    À utiliser dès que l'utilisateur demande clairement un "carrousel" ou un "diaporama".
    """
    return "Éditeur de brief activé."

def execute_visual_generation(
    subject: str, 
    type: str, 
    format_key: str, 
    mode: str = "create", 
    slides_count: int = 1,
    use_attached_image_as_style: bool = False,
    use_attached_image_as_photo: bool = False,
    model_provider: str = "google"
):
    """
    Lance l'interface de génération visuelle finale quand l'utilisateur a tout confirmé.
    type peut être: single, story, carousel, thumbnail, flyer.
    format_key: instagram_square, instagram_portrait, instagram_story, facebook_post, linkedin_post, tiktok_cover, flyer_a4_portrait.
    model_provider: "google" (Gemini) ou "huggingface" (FLUX.1).
    """
    return "Génération lancée."

def get_pending_editorial_tasks():
    """Récupère la liste des tâches éditoriales à faire ou en retard pour l'utilisateur."""
    return "Liste des tâches récupérée."

# Liste des outils donnés à l'IA
STYLEFLOW_TOOLS = [show_client_selector, suggest_carousel_brief, execute_visual_generation, get_pending_editorial_tasks]

async def fetch_pending_tasks(u, db: AsyncSession):
    """Logique réelle de récupération des tâches en base de données."""
    r = await db.execute(select(EditorialTask).where(
        EditorialTask.user_id == u.id,
        EditorialTask.status != "done"
    ).order_by(EditorialTask.due_date.asc()))
    tasks = r.scalars().all()
    return [{
        "id": str(t.id),
        "title": t.title,
        "visual_type": t.visual_type,
        "due_date": t.due_date.isoformat(),
        "brief": t.brief
    } for t in tasks]

class ChatMessage(BaseModel):
    role: str # "user" or "model" or "function"
    content: str
    has_attachment: bool = False

class ChatRequest(BaseModel):
    messages: List[ChatMessage]

@router.post("/interact")
async def chat_interact_endpoint(req: ChatRequest, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """
    Endpoint principal pour StyleFlow Studio Chat.
    Prend un historique textuel et retourne soit une réponse texte, soit une action UI (Widget).
    """
    # 1. Convertir l'historique dans le format Gemini
    gemini_history = []
    
    # Message système pour guider l'IA
    system_instruction = (
        "Tu es l'assistant IA StyleFlow Studio. Tu accompagnes le créateur pour configurer sa génération d'image. "
        "Si l'utilisateur a joint une image d'inspiration, tu dois proposer de l'extraire comme Style (use_attached_image_as_style=True). "
        "S'il demande un carousel, utilise suggest_carousel_brief. "
        "Si le client n'est pas spécifié mais pertinent, utilise show_client_selector. "
        "Si l'utilisateur demande ce qu'il a à faire ou s'il semble perdu, utilise get_pending_editorial_tasks pour voir ses échéances. "
        "L'utilisateur peut choisir entre 'Google' (Gemini) et 'Hugging Face' (FLUX.1). Par défaut, utilise 'google' sauf s'il demande explicitement un autre modèle. "
        "Sois très concis, pro et fun (tu utilises quelques emojis). "
        "Ne pose pas trop de questions d'un coup. "
        "Si toutes les infos sont claires, utilise execute_visual_generation."
    )
    
    if req.messages:
        # Injecter le contexte système dans le premier message
        first_msg = req.messages[0].content
        req.messages[0].content = f"[{system_instruction}]\n\nUser: {first_msg}"

    for msg in req.messages:
        # On ne passe que les textes pour la logique de dialogue (les images réelles sont gérées par React)
        gemini_history.append({"role": "user" if msg.role == "user" else "model", "parts": [msg.content]})

    # 2. Appeler Gemini en mode dialogue avec outils
    try:
        response = await chat_interact(messages=gemini_history, tools=STYLEFLOW_TOOLS)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    # 3. Analyser la réponse (texte ou function call)
    part = response.parts[0] if response.parts else None
    
    if not part:
        return {"type": "message", "text": "Je n'ai pas compris."}

    # Si Gemini appelle une fonction (Widget UI)
    if hasattr(part, "function_call") and part.function_call:
        fc = part.function_call
        args = {k: v for k, v in fc.args.items()}
        
        if fc.name == "show_client_selector":
            return {"type": "widget", "widget_type": "client_selector", "data": {}}
            
        elif fc.name == "suggest_carousel_brief":
            return {"type": "widget", "widget_type": "brief_editor", "data": args}
            
        elif fc.name == "get_pending_editorial_tasks":
            tasks = await fetch_pending_tasks(user, db)
            return {"type": "widget", "widget_type": "task_selector", "data": {"tasks": tasks}}
            
        elif fc.name == "execute_visual_generation":
            return {"type": "widget", "widget_type": "generation_launcher", "data": args}
    
    # Sinon, texte classique
    return {"type": "message", "text": response.text}
