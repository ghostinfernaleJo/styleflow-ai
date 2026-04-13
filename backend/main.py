from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import engine, Base
from app.routers import auth, clients, jobs, projects, reverse_prompt, editorial
from app.routers import analyze_visual, carousel, chat, avatars
import os
from dotenv import load_dotenv
import cloudinary

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(title="StyleFlow AI", version="3.3.0", lifespan=lifespan)

SECRET_KEY = os.getenv("SECRET_KEY", "change_me")
if SECRET_KEY == "change_me":
    print("⚠️  WARNING: Using default SECRET_KEY. Set a strong key in .env")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,            prefix="/api/auth",            tags=["Auth"])
app.include_router(clients.router,         prefix="/api/clients",         tags=["Clients"])
app.include_router(jobs.router,            prefix="/api/jobs",            tags=["Jobs"])
app.include_router(projects.router,        prefix="/api/projects",        tags=["Projects"])
app.include_router(reverse_prompt.router,  prefix="/api/reverse-prompt",  tags=["Reverse Prompt"])
app.include_router(analyze_visual.router,  prefix="/api/analyze-visual",  tags=["Analyze Visual"])
app.include_router(carousel.router,        prefix="/api/carousel",        tags=["Carousel"])
app.include_router(editorial.router,       prefix="/api/editorial",       tags=["Editorial"])
app.include_router(chat.router,            prefix="/api/chat",            tags=["Chat"])
app.include_router(avatars.router,         prefix="/api/avatars",         tags=["Avatars"])

@app.get("/health")
async def health():
    return {
        "status": "ok",
        "version": "3.3.0",
        "provider": "Google Gemini (direct — no n8n)",
        "gemini_key_set": bool(os.getenv("GEMINI_API_KEY")),
    }

