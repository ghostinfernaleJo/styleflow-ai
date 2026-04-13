# STYLEFLOW AI — Guide d'Implémentation Complet

> **Stack** : React 18 + Vite · FastAPI Python · n8n (Docker local) · PostgreSQL (Docker)  
> **Auteur** : Tchoumene Ngoufo Joel · **Version** : 1.0 MVP · **Date** : Mars 2026  
> **Usage** : Rédigé pour être consommé directement par une IA. Chaque module est autonome et prêt à coder.

---

## Table des matières

- [0. Vue d'ensemble](#0-vue-densemble)
- [1. Configuration Windows](#1-configuration-windows)
- [2. Base de données PostgreSQL Docker](#2-base-de-données-postgresql-docker)
- [MODULE 01 — Auth](#module-01--auth)
- [MODULE 02 — Clients](#module-02--clients)
- [MODULE 03 — Brand Assets](#module-03--brand-assets)
- [MODULE 04 — Jobs et Génération](#module-04--jobs-et-génération)
- [MODULE 05 — Workflow n8n](#module-05--workflow-n8n)
- [MODULE 06 — Carrousel](#module-06--carrousel)
- [MODULE 07 — Texte libre sur image](#module-07--texte-libre-sur-image)
- [MODULE 08 — YouTube Thumbnails](#module-08--youtube-thumbnails)
- [MODULE 09 — Crédits et Paiement](#module-09--crédits-et-paiement)
- [MODULE 10 — Layout et Navigation](#module-10--layout-et-navigation)
- [MODULE 11 — Page Generate](#module-11--page-generate)
- [MODULE 12 — Page Clients](#module-12--page-clients)
- [MODULE 13 — Page Dashboard](#module-13--page-dashboard)
- [MODULE 14 — Page Historique Jobs](#module-14--page-historique-jobs)
- [9. Règles absolues pour l'IA](#9-règles-absolues-pour-lia)
- [10. Ordre d'implémentation](#10-ordre-dimplémentation)
- [11. Prompts prêts à l'emploi](#11-prompts-prêts-à-lemploi)
- [12. Dépannage](#12-dépannage)

---

## 0. Vue d'ensemble

### Architecture globale

```
┌─────────────────────────────────────────────────────────┐
│  VOTRE PC                                               │
│                                                         │
│  ┌──────────────┐     ┌──────────────┐                 │
│  │  React/Vite  │────▶│  FastAPI     │                 │
│  │  :5173       │     │  :8000       │                 │
│  └──────────────┘     └──────┬───────┘                 │
│                              │ webhook                  │
│                       ┌──────▼───────┐                 │
│                       │  n8n Docker  │                 │
│                       │  :5678       │                 │
│                       └──────┬───────┘                 │
│                              │                          │
│                       ┌──────▼───────┐                 │
│                       │  PostgreSQL  │                 │
│                       │  Docker:5432 │                 │
│                       └──────────────┘                 │
└─────────────────────────────────────────────────────────┘
         │ APIs externes
         ▼
┌────────────────────────────────────────────────────────┐
│  Together AI (FLUX.1)  ·  Gemini 2.0 Flash  ·  Cloudinary │
└────────────────────────────────────────────────────────┘
```

### Stack par couche

| Couche | Technologie | Rôle | Port |
|--------|-------------|------|------|
| Frontend | React 18 + Vite + Tailwind CSS | Interface utilisateur | 5173 |
| Backend | Python 3.12 + FastAPI | API REST | 8000 |
| Orchestrateur | n8n (Docker existant) | Workflows IA | 5678 |
| Base de données | PostgreSQL 16 (Docker) | Persistance | 5432 |
| Admin DB | pgAdmin 4 (Docker) | Interface DB | 5050 |
| Image IA | Together AI FLUX.1 Schnell | Génération images | cloud |
| Texte IA | Google Gemini 2.0 Flash | Prompt Mère + accroches | cloud |
| Stockage | Cloudinary Free | CDN images | cloud |

### APIs externes et coût réel

| API | Usage | Gratuit | Après quota |
|-----|-------|---------|-------------|
| Together AI FLUX.1 | Génération images | 3 mois illimité | $0,003/image ~1,7 FCFA |
| Google Gemini 2.0 Flash | Prompt Mère + accroches | 1 000 req/jour | $0,075/1M tokens |
| Cloudinary Free | Stockage + CDN | 25 crédits/mois | $89/mois plan Plus |
| FedaPay / CinetPay | Mobile Money | — | ~2% par transaction |

> **Coût MVP à 200 visuels/mois : ~340 FCFA.** Tout le reste est gratuit pendant 3 mois.

---

## 1. Configuration Windows

### 1.1 Outils à installer dans l'ordre

| # | Outil | URL | Vérification |
|---|-------|-----|--------------|
| 1 | Git for Windows | git-scm.com | `git --version` |
| 2 | Node.js 20 LTS | nodejs.org | `node --version` |
| 3 | Python 3.12 | python.org — cocher "Add to PATH" | `python --version` |
| 4 | Docker Desktop | docker.com/products/docker-desktop | `docker --version` |
| 5 | VS Code | code.visualstudio.com | Extensions : Python, ESLint, Prettier, Docker |

### 1.2 Structure des dossiers

```
C:\projets\styleflow\
  ├── docker-compose.yml
  ├── backend\
  │   ├── main.py
  │   ├── requirements.txt
  │   ├── .env
  │   ├── init.sql
  │   └── app\
  │       ├── database.py
  │       ├── models\models.py
  │       ├── routers\auth.py
  │       ├── routers\clients.py
  │       ├── routers\jobs.py
  │       ├── routers\assets.py
  │       └── services\auth_service.py
  ├── frontend\
  │   ├── package.json
  │   ├── vite.config.js
  │   └── src\
  │       ├── main.jsx
  │       ├── App.jsx
  │       ├── store.js
  │       ├── index.css
  │       ├── components\Layout.jsx
  │       ├── components\TextLayerEditor.jsx
  │       ├── components\ImageCard.jsx
  │       ├── components\SlideCounter.jsx
  │       ├── pages\LoginPage.jsx
  │       ├── pages\DashboardPage.jsx
  │       ├── pages\GeneratePage.jsx
  │       ├── pages\ClientsPage.jsx
  │       ├── pages\JobsPage.jsx
  │       ├── services\api.js
  │       └── hooks\useJobPoller.js
  └── n8n\
      └── workflow_styleflow.json
```

### 1.3 Commandes de démarrage

```powershell
# Terminal 1 - PostgreSQL
cd C:\projets\styleflow
docker-compose up -d

# Terminal 2 - Backend FastAPI
cd C:\projets\styleflow\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
# Si erreur ExecutionPolicy :
# Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 3 - Frontend React
cd C:\projets\styleflow\frontend
npm install
npm run dev

# n8n : ouvrir http://localhost:5678
# Workflows -> Import from file -> n8n/workflow_styleflow.json
# Activer le workflow (toggle Active)
# Copier l'URL webhook -> backend/.env -> N8N_WEBHOOK_URL
```

### 1.4 docker-compose.yml

```yaml
version: "3.9"
services:
  postgres:
    image: postgres:16-alpine
    container_name: styleflow_db
    restart: unless-stopped
    environment:
      POSTGRES_USER: styleflow
      POSTGRES_PASSWORD: styleflow2026
      POSTGRES_DB: styleflow
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backend/init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - styleflow_net

  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: styleflow_pgadmin
    restart: unless-stopped
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@styleflow.local
      PGADMIN_DEFAULT_PASSWORD: admin2026
    ports:
      - "5050:80"
    networks:
      - styleflow_net
    depends_on:
      - postgres

volumes:
  postgres_data:

networks:
  styleflow_net:
    driver: bridge
```

### 1.5 backend/.env

```env
DATABASE_URL=postgresql://styleflow:styleflow2026@localhost:5432/styleflow
TOGETHER_API_KEY=your_together_ai_key_here
GEMINI_API_KEY=your_gemini_api_key_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
N8N_WEBHOOK_URL=http://localhost:5678/webhook/styleflow-generate
N8N_CALLBACK_SECRET=styleflow_secret_2026
SECRET_KEY=remplacer_par_une_chaine_aleatoire_longue
FRONTEND_URL=http://localhost:5173
PORT=8000
```

### 1.6 Obtenir les clés API

| API | URL | Gratuit |
|-----|-----|---------|
| Together AI | api.together.ai -> Sign Up -> API Keys | 3 mois FLUX.1 illimité |
| Google Gemini | aistudio.google.com -> Get API Key | 1 000 req/jour |
| Cloudinary | cloudinary.com -> Sign Up | 25 crédits/mois |

---

## 2. Base de données PostgreSQL Docker

### 2.1 backend/init.sql

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name          VARCHAR(255) NOT NULL,
    credits       INTEGER NOT NULL DEFAULT 100,
    created_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE clients (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
    name          VARCHAR(255) NOT NULL,
    sector        VARCHAR(100),
    logo_url      VARCHAR(500),
    brand_colors  JSONB DEFAULT '[]',
    prompt_mere   TEXT,
    created_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE jobs (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
    client_id     UUID REFERENCES clients(id) ON DELETE SET NULL,
    type          VARCHAR(50)  NOT NULL,
    status        VARCHAR(30)  NOT NULL DEFAULT 'pending',
    prompt        TEXT         NOT NULL,
    user_text     JSONB        DEFAULT '[]',
    slides_count  INTEGER      DEFAULT 1,
    result_urls   JSONB        DEFAULT '[]',
    credits_used  INTEGER      DEFAULT 1,
    error_msg     TEXT,
    created_at    TIMESTAMP DEFAULT NOW(),
    completed_at  TIMESTAMP
);

CREATE TABLE brand_assets (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id  UUID REFERENCES clients(id) ON DELETE CASCADE,
    type       VARCHAR(50) NOT NULL,
    name       VARCHAR(255),
    url        VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_jobs_user_id    ON jobs(user_id);
CREATE INDEX idx_jobs_status     ON jobs(status);
CREATE INDEX idx_clients_user_id ON clients(user_id);

INSERT INTO users (email, name, password_hash, credits)
VALUES (
    'demo@styleflow.local',
    'Agence Demo',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlJesggkArA.l9R6U1r7hxIqy',
    500
);
```

> Mot de passe du compte démo : `styleflow2026`

### 2.2 Format du champ user_text

```json
[
  {
    "text": "Café Premium",
    "x": 50,
    "y": 20,
    "size": 60,
    "color": "#FFFFFF",
    "bold": true,
    "align": "center"
  }
]
```

> x et y sont des pourcentages (0-100) depuis le coin haut-gauche.

### 2.3 Statuts d'un job

| Statut | Signification | Action frontend |
|--------|---------------|-----------------|
| `pending` | Créé, envoyé à n8n | Poll toutes les 3 secondes |
| `processing` | n8n génère | Poll toutes les 3 secondes |
| `done` | Images dans result_urls | Afficher les images |
| `error` | Echec, crédits remboursés | Afficher l'erreur |

### 2.4 app/database.py

```python
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "").replace(
    "postgresql://", "postgresql+asyncpg://"
)

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
```

### 2.5 app/models/models.py

```python
from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import uuid

class User(Base):
    __tablename__ = "users"
    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email         = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    name          = Column(String, nullable=False)
    credits       = Column(Integer, default=100)
    created_at    = Column(DateTime, default=datetime.utcnow)
    clients       = relationship("Client",     back_populates="user", cascade="all, delete")
    jobs          = relationship("Job",        back_populates="user", cascade="all, delete")

class Client(Base):
    __tablename__ = "clients"
    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id       = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    name          = Column(String, nullable=False)
    sector        = Column(String)
    logo_url      = Column(String)
    brand_colors  = Column(JSON, default=list)
    prompt_mere   = Column(Text)
    created_at    = Column(DateTime, default=datetime.utcnow)
    user          = relationship("User",       back_populates="clients")
    jobs          = relationship("Job",        back_populates="client")
    assets        = relationship("BrandAsset", back_populates="client", cascade="all, delete")

class Job(Base):
    __tablename__ = "jobs"
    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id       = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    client_id     = Column(UUID(as_uuid=True), ForeignKey("clients.id"), nullable=True)
    type          = Column(String, nullable=False)
    status        = Column(String, default="pending")
    prompt        = Column(Text, nullable=False)
    user_text     = Column(JSON, default=list)
    slides_count  = Column(Integer, default=1)
    result_urls   = Column(JSON, default=list)
    credits_used  = Column(Integer, default=1)
    error_msg     = Column(Text)
    created_at    = Column(DateTime, default=datetime.utcnow)
    completed_at  = Column(DateTime)
    user          = relationship("User",   back_populates="jobs")
    client        = relationship("Client", back_populates="jobs")

class BrandAsset(Base):
    __tablename__ = "brand_assets"
    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    client_id  = Column(UUID(as_uuid=True), ForeignKey("clients.id"), nullable=False)
    type       = Column(String, nullable=False)
    name       = Column(String)
    url        = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    client     = relationship("Client", back_populates="assets")
```

### 2.6 main.py

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database import engine, Base
from app.routers import auth, clients, jobs, assets
import os
from dotenv import load_dotenv

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(title="StyleFlow AI", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,    prefix="/api/auth",    tags=["Auth"])
app.include_router(clients.router, prefix="/api/clients", tags=["Clients"])
app.include_router(jobs.router,    prefix="/api/jobs",    tags=["Jobs"])
app.include_router(assets.router,  prefix="/api/assets",  tags=["Assets"])

@app.get("/health")
async def health():
    return {"status": "ok"}
```

### 2.7 requirements.txt

```
fastapi==0.115.0
uvicorn[standard]==0.30.6
sqlalchemy==2.0.35
asyncpg==0.29.0
python-dotenv==1.0.1
passlib[bcrypt]==1.7.4
python-jose[cryptography]==3.3.0
python-multipart==0.0.12
httpx==0.27.2
cloudinary==1.41.0
Pillow==10.4.0
aiofiles==24.1.0
pydantic[email]==2.9.2
pydantic-settings==2.5.2
```

---

## MODULE 01 — Auth

### Fonctionnalités
- Inscription email + mot de passe + nom
- Connexion -> retourne un JWT valable 24h
- Route protégée /me retourne l'utilisateur connecté + crédits
- Toutes les routes sensibles vérifient le JWT via get_current_user()

### Routes

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/auth/register` | Non | Créer un compte, retourne JWT |
| POST | `/api/auth/login` | Non | Connexion, retourne JWT |
| GET | `/api/auth/me` | Oui | Infos user + crédits |

### app/services/auth_service.py

```python
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.models import User
import os

SECRET_KEY   = os.getenv("SECRET_KEY", "change_me")
ALGORITHM    = "HS256"
EXPIRE_HOURS = 24

pwd_context   = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict) -> str:
    payload = {**data, "exp": datetime.utcnow() + timedelta(hours=EXPIRE_HOURS)}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    exc = HTTPException(status_code=401, detail="Token invalide ou expiré",
                        headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            raise exc
    except JWTError:
        raise exc
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise exc
    return user
```

### app/routers/auth.py

```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel, EmailStr
from app.database import get_db
from app.models.models import User
from app.services.auth_service import (
    hash_password, verify_password, create_access_token, get_current_user
)

router = APIRouter()

class RegisterBody(BaseModel):
    email: EmailStr
    password: str
    name: str

class LoginBody(BaseModel):
    email: EmailStr
    password: str

@router.post("/register", status_code=201)
async def register(body: RegisterBody, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none():
        raise HTTPException(400, "Email déjà utilisé")
    user = User(email=body.email, name=body.name,
                password_hash=hash_password(body.password), credits=100)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer",
            "name": user.name, "credits": user.credits}

@router.post("/login")
async def login(body: LoginBody, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Email ou mot de passe incorrect")
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer",
            "name": user.name, "credits": user.credits}

@router.get("/me")
async def me(current_user: User = Depends(get_current_user)):
    return {"id": str(current_user.id), "email": current_user.email,
            "name": current_user.name, "credits": current_user.credits}
```

### frontend/src/services/api.js

```javascript
import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sf_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sf_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: (email, password, name) => api.post('/auth/register', { email, password, name }),
  login:    (email, password)       => api.post('/auth/login',    { email, password }),
  me:       ()                      => api.get('/auth/me'),
}

export const clientsAPI = {
  list:       ()         => api.get('/clients'),
  create:     (data)     => api.post('/clients', data),
  update:     (id, data) => api.put(`/clients/${id}`, data),
  delete:     (id)       => api.delete(`/clients/${id}`),
  uploadLogo: (id, file) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post(`/clients/${id}/logo`, fd)
  },
}

export const jobsAPI = {
  create: (data) => api.post('/jobs', data),
  list:   ()     => api.get('/jobs'),
  get:    (id)   => api.get(`/jobs/${id}`),
}

export const assetsAPI = {
  list:   (clientId)                   => api.get(`/assets/${clientId}`),
  upload: (clientId, type, name, file) => {
    const fd = new FormData()
    fd.append('asset_type', type)
    fd.append('name', name)
    fd.append('file', file)
    return api.post(`/assets/${clientId}`, fd)
  },
}

export default api
```

### frontend/src/store.js

```javascript
import { create } from 'zustand'
import { authAPI } from './services/api'

export const useStore = create((set, get) => ({
  user:  null,
  token: localStorage.getItem('sf_token'),

  login: async (email, password) => {
    const { data } = await authAPI.login(email, password)
    localStorage.setItem('sf_token', data.access_token)
    set({ token: data.access_token, user: { name: data.name, credits: data.credits } })
  },

  register: async (email, password, name) => {
    const { data } = await authAPI.register(email, password, name)
    localStorage.setItem('sf_token', data.access_token)
    set({ token: data.access_token, user: { name: data.name, credits: data.credits } })
  },

  logout: () => {
    localStorage.removeItem('sf_token')
    set({ token: null, user: null })
  },

  fetchMe: async () => {
    try {
      const { data } = await authAPI.me()
      set({ user: data })
    } catch {
      get().logout()
    }
  },

  updateCredits: (newTotal) => set(s => ({
    user: s.user ? { ...s.user, credits: newTotal } : null
  })),
}))
```

---

## MODULE 02 — Clients

### Fonctionnalités
- Créer / modifier / supprimer un client
- Uploader le logo -> stocké sur Cloudinary
- Enregistrer le Prompt Mère (ADN visuel)
- Lister tous les clients de l'utilisateur

### Routes

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/api/clients` | Oui | Liste les clients |
| POST | `/api/clients` | Oui | Créer un client |
| PUT | `/api/clients/{id}` | Oui | Modifier un client |
| DELETE | `/api/clients/{id}` | Oui | Supprimer |
| POST | `/api/clients/{id}/logo` | Oui | Upload logo Cloudinary |

### app/routers/clients.py

```python
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Optional
import cloudinary, cloudinary.uploader, os

from app.database import get_db
from app.models.models import Client, User
from app.services.auth_service import get_current_user

router = APIRouter()

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

class ClientBody(BaseModel):
    name: str
    sector: Optional[str] = None
    brand_colors: List[str] = []
    prompt_mere: Optional[str] = None

def _serialize(c):
    return {"id": str(c.id), "name": c.name, "sector": c.sector,
            "logo_url": c.logo_url, "brand_colors": c.brand_colors,
            "prompt_mere": c.prompt_mere, "created_at": c.created_at.isoformat()}

@router.get("/")
async def list_clients(db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.user_id == u.id))
    return [_serialize(c) for c in r.scalars().all()]

@router.post("/", status_code=201)
async def create_client(body: ClientBody, db=Depends(get_db), u=Depends(get_current_user)):
    c = Client(user_id=u.id, name=body.name, sector=body.sector,
               brand_colors=body.brand_colors, prompt_mere=body.prompt_mere)
    db.add(c)
    await db.commit()
    await db.refresh(c)
    return _serialize(c)

@router.put("/{client_id}")
async def update_client(client_id: str, body: ClientBody,
                        db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c:
        raise HTTPException(404, "Client introuvable")
    c.name = body.name
    c.sector = body.sector
    c.brand_colors = body.brand_colors
    if body.prompt_mere is not None:
        c.prompt_mere = body.prompt_mere
    await db.commit()
    return _serialize(c)

@router.delete("/{client_id}", status_code=204)
async def delete_client(client_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c:
        raise HTTPException(404, "Client introuvable")
    await db.delete(c)
    await db.commit()

@router.post("/{client_id}/logo")
async def upload_logo(client_id: str, file: UploadFile = File(...),
                      db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c:
        raise HTTPException(404, "Client introuvable")
    contents = await file.read()
    result = cloudinary.uploader.upload(
        contents, folder=f"styleflow/logos/{client_id}", public_id="logo", overwrite=True
    )
    c.logo_url = result["secure_url"]
    await db.commit()
    return {"logo_url": c.logo_url}
```

---

## MODULE 03 — Brand Assets

### Fonctionnalités
- Uploader des actifs de marque par client : logo alternatif, police, élément graphique
- Lister tous les actifs d'un client
- Stockage sur Cloudinary, référence en DB

### Routes

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/assets/{client_id}` | Oui | Upload actif (logo/font/element) |
| GET | `/api/assets/{client_id}` | Oui | Liste actifs d'un client |

### app/routers/assets.py

```python
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import cloudinary, cloudinary.uploader

from app.database import get_db
from app.models.models import BrandAsset, Client
from app.services.auth_service import get_current_user

router = APIRouter()

@router.post("/{client_id}", status_code=201)
async def upload_asset(
    client_id: str,
    asset_type: str  = Form(...),
    name: str        = Form(...),
    file: UploadFile = File(...),
    db=Depends(get_db), u=Depends(get_current_user)
):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    if not r.scalar_one_or_none():
        raise HTTPException(404, "Client introuvable")
    contents = await file.read()
    result = cloudinary.uploader.upload(contents, folder=f"styleflow/assets/{client_id}")
    asset = BrandAsset(client_id=client_id, type=asset_type, name=name, url=result["secure_url"])
    db.add(asset)
    await db.commit()
    return {"url": asset.url, "name": asset.name, "type": asset.type}

@router.get("/{client_id}")
async def list_assets(client_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(BrandAsset).where(BrandAsset.client_id == client_id))
    return [{"id": str(a.id), "type": a.type, "name": a.name, "url": a.url}
            for a in r.scalars().all()]
```

---

## MODULE 04 — Jobs et Génération

### Fonctionnalités
- Créer un job : débite les crédits, déclenche n8n
- Lister les 50 derniers jobs
- Récupérer le statut d'un job (polling)
- Recevoir le callback de n8n (résultat ou erreur)
- Remboursement automatique si erreur

### Crédits par type

| Type | Crédits |
|------|---------|
| single | 1 |
| story | 1 |
| thumbnail | 2 |
| carousel | nombre de slides (min 4) |

### Formats et dimensions

| Format | Dimensions | Usage |
|--------|-----------|-------|
| `1:1` | 1024x1024 | Post Instagram carré |
| `9:16` | 768x1344 | Story / Reels / TikTok |
| `16:9` | 1344x768 | YouTube / Twitter |
| `4:5` | 896x1120 | Post portrait |

### Routes

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/jobs` | Oui | Créer un job |
| GET | `/api/jobs` | Oui | Historique 50 jobs |
| GET | `/api/jobs/{id}` | Oui | Statut et résultat |
| POST | `/api/jobs/callback` | Secret | Webhook n8n |

### Body POST /api/jobs

```json
{
  "client_id": "uuid-optionnel",
  "type": "single",
  "subject": "Un café fumant sur une terrasse",
  "style_prompt": "",
  "format": "1:1",
  "slides_count": 1,
  "user_texts": [
    {
      "text": "Café Premium",
      "x": 50, "y": 20,
      "size": 60, "color": "#FFFFFF",
      "bold": true, "align": "center"
    }
  ]
}
```

### app/routers/jobs.py

```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import httpx, os

from app.database import get_db
from app.models.models import Job, User, Client
from app.services.auth_service import get_current_user

router = APIRouter()

CREDITS_MAP = {"single": 1, "story": 1, "thumbnail": 2, "carousel": 4}
FORMAT_DIMS = {"1:1": "1024x1024", "9:16": "768x1344", "16:9": "1344x768", "4:5": "896x1120"}

class TextLayer(BaseModel):
    text:  str
    x:     float = 50
    y:     float = 80
    size:  int   = 40
    color: str   = "#FFFFFF"
    bold:  bool  = True
    align: str   = "center"

class CreateJobBody(BaseModel):
    client_id:    Optional[str] = None
    type:         str
    subject:      str
    style_prompt: Optional[str] = None
    format:       str = "1:1"
    slides_count: int = 1
    user_texts:   List[TextLayer] = []

class N8NCallback(BaseModel):
    job_id:      str
    status:      str
    result_urls: List[str] = []
    error_msg:   Optional[str] = None
    secret:      str

@router.post("/", status_code=202)
async def create_job(body: CreateJobBody,
                     db: AsyncSession = Depends(get_db),
                     u: User = Depends(get_current_user)):

    credits_needed = CREDITS_MAP.get(body.type, 1)
    if body.type == "carousel":
        credits_needed = max(4, body.slides_count)

    if u.credits < credits_needed:
        raise HTTPException(402, f"Crédits insuffisants ({u.credits} dispo, {credits_needed} requis)")

    style_prompt = body.style_prompt or ""
    client_logo  = None
    if body.client_id:
        r = await db.execute(
            select(Client).where(Client.id == body.client_id, Client.user_id == u.id)
        )
        c = r.scalar_one_or_none()
        if c:
            style_prompt = style_prompt or c.prompt_mere or ""
            client_logo  = c.logo_url

    final_prompt = f"{style_prompt}. {body.subject}".strip(". ") if style_prompt else body.subject

    if body.type == "thumbnail":
        final_prompt = (
            f"YouTube thumbnail, highly expressive face in foreground, vivid saturated colors, "
            f"high contrast background, bold typography space reserved on right side. "
            f"{final_prompt}. Professional photography style, 16:9 format."
        )

    dimensions = FORMAT_DIMS.get(body.format, "1024x1024")

    job = Job(
        user_id=u.id, client_id=body.client_id, type=body.type,
        status="pending", prompt=final_prompt,
        user_text=[t.model_dump() for t in body.user_texts],
        slides_count=body.slides_count, credits_used=credits_needed,
    )
    db.add(job)
    u.credits -= credits_needed
    await db.commit()
    await db.refresh(job)

    backend_url = os.getenv("FRONTEND_URL", "http://localhost:8000").replace("5173", "8000")
    n8n_payload = {
        "job_id":       str(job.id),
        "prompt":       final_prompt,
        "type":         body.type,
        "dimensions":   dimensions,
        "slides_count": body.slides_count,
        "user_texts":   [t.model_dump() for t in body.user_texts],
        "logo_url":     client_logo,
        "callback_url": f"{backend_url}/api/jobs/callback",
        "secret":       os.getenv("N8N_CALLBACK_SECRET"),
    }
    try:
        async with httpx.AsyncClient(timeout=5.0) as client_http:
            await client_http.post(os.getenv("N8N_WEBHOOK_URL"), json=n8n_payload)
    except Exception:
        pass

    return {"job_id": str(job.id), "status": "pending",
            "credits_used": credits_needed, "credits_remaining": u.credits}

@router.post("/callback")
async def job_callback(body: N8NCallback, db: AsyncSession = Depends(get_db)):
    if body.secret != os.getenv("N8N_CALLBACK_SECRET"):
        raise HTTPException(403, "Secret invalide")
    r = await db.execute(select(Job).where(Job.id == body.job_id))
    job = r.scalar_one_or_none()
    if not job:
        raise HTTPException(404, "Job introuvable")
    job.status       = body.status
    job.result_urls  = body.result_urls
    job.error_msg    = body.error_msg
    job.completed_at = datetime.utcnow()
    if body.status == "error":
        r2 = await db.execute(select(User).where(User.id == job.user_id))
        user = r2.scalar_one_or_none()
        if user:
            user.credits += job.credits_used
    await db.commit()
    return {"ok": True}

@router.get("/")
async def list_jobs(db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(
        select(Job).where(Job.user_id == u.id).order_by(Job.created_at.desc()).limit(50)
    )
    return [{"id": str(j.id), "type": j.type, "status": j.status,
             "prompt": j.prompt[:80], "result_urls": j.result_urls,
             "credits_used": j.credits_used, "created_at": j.created_at.isoformat()}
            for j in r.scalars().all()]

@router.get("/{job_id}")
async def get_job(job_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Job).where(Job.id == job_id, Job.user_id == u.id))
    j = r.scalar_one_or_none()
    if not j:
        raise HTTPException(404, "Job introuvable")
    return {"id": str(j.id), "status": j.status, "type": j.type,
            "result_urls": j.result_urls, "error_msg": j.error_msg,
            "user_text": j.user_text, "slides_count": j.slides_count}
```

---

## MODULE 05 — Workflow n8n

### Fonctionnalités
- Recevoir le webhook du backend
- Répondre 202 immédiatement (asynchrone)
- Appeler Together AI FLUX.1 Schnell
- Gérer le carrousel en boucle sur N slides
- Envoyer le callback au backend
- Gérer les erreurs -> status=error

### Variables d'environnement dans n8n

> Settings -> Environment Variables

| Variable | Valeur |
|----------|--------|
| `TOGETHER_API_KEY` | Votre clé Together AI |
| `GEMINI_API_KEY` | Votre clé Google Gemini |

### Schéma du workflow

```
[Webhook Trigger]
      |
      +---> [Respond 202]   <- immédiat
      |
      v
[Is Carousel?]
      |
      +-- OUI --> [Split N slides] --> [Together AI x N] --> [Aggregate]
      |                                                           |
      +-- NON --> [Together AI Single] --> [Extract URL]         |
                                                 |               |
                                                 +---------------+
                                                         |
                                                         v
                                                [Callback Backend]
```

### n8n/workflow_styleflow.json

```json
{
  "name": "StyleFlow — Generate Visual",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "styleflow-generate",
        "responseMode": "responseNode",
        "options": {}
      },
      "id": "webhook-trigger",
      "name": "Webhook Trigger",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 1.1,
      "position": [240, 300]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={ \"received\": true }",
        "options": {}
      },
      "id": "respond-202",
      "name": "Respond 202",
      "type": "n8n-nodes-base.respondToWebhook",
      "typeVersion": 1,
      "position": [460, 180]
    },
    {
      "parameters": {
        "conditions": {
          "options": { "caseSensitive": false },
          "conditions": [
            {
              "leftValue": "={{ $json.body.type }}",
              "rightValue": "carousel",
              "operator": { "type": "string", "operation": "equals" }
            }
          ]
        }
      },
      "id": "is-carousel",
      "name": "Is Carousel?",
      "type": "n8n-nodes-base.if",
      "typeVersion": 2,
      "position": [460, 380]
    },
    {
      "parameters": {
        "method": "POST",
        "url": "https://api.together.xyz/v1/images/generations",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            { "name": "Authorization", "value": "Bearer {{ $env.TOGETHER_API_KEY }}" },
            { "name": "Content-Type",  "value": "application/json" }
          ]
        },
        "sendBody": true,
        "specifyBody": "json",
        "jsonBody": "={\n  \"model\": \"black-forest-labs/FLUX.1-schnell-Free\",\n  \"prompt\": \"{{ $('Webhook Trigger').item.json.body.prompt }}\",\n  \"width\":  {{ $('Webhook Trigger').item.json.body.dimensions.split('x')[0] }},\n  \"height\": {{ $('Webhook Trigger').item.json.body.dimensions.split('x')[1] }},\n  \"steps\": 4,\n  \"n\": 1\n}",
        "options": {}
      },
      "id": "together-single",
      "name": "Together AI Single",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.2,
      "position": [700, 260]
    },
    {
      "parameters": {
        "mode": "runOnceForEachItem",
        "jsCode": "const body = $('Webhook Trigger').item.json.body;\nconst n = body.slides_count || 3;\nreturn Array.from({length: n}, (_, i) => ({\n  json: {\n    slide_index: i,\n    prompt: `${body.prompt}, visual ${i+1} of ${n}, cohesive series`,\n    dimensions: body.dimensions,\n    job_id: body.job_id\n  }\n}));"
      },
      "id": "carousel-split",
      "name": "Split Carousel",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [700, 500]
    },
    {
      "parameters": {
        "method": "POST",
        "url": "https://api.together.xyz/v1/images/generations",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [
            { "name": "Authorization", "value": "Bearer {{ $env.TOGETHER_API_KEY }}" },
            { "name": "Content-Type",  "value": "application/json" }
          ]
        },
        "sendBody": true,
        "specifyBody": "json",
        "jsonBody": "={\n  \"model\": \"black-forest-labs/FLUX.1-schnell-Free\",\n  \"prompt\": \"{{ $json.prompt }}\",\n  \"width\":  {{ $json.dimensions.split('x')[0] }},\n  \"height\": {{ $json.dimensions.split('x')[1] }},\n  \"steps\": 4,\n  \"n\": 1\n}",
        "options": {}
      },
      "id": "together-carousel",
      "name": "Together AI Carousel Slide",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.2,
      "position": [920, 500]
    },
    {
      "parameters": {
        "mode": "runOnceForAllItems",
        "jsCode": "const urls = $input.all().map(i => i.json.data?.[0]?.url || i.json.data?.[0]?.b64_json || '');\nreturn [{ json: { image_urls: urls, job_id: $('Webhook Trigger').first().json.body.job_id } }];"
      },
      "id": "aggregate-carousel",
      "name": "Aggregate Carousel",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1140, 500]
    },
    {
      "parameters": {
        "mode": "runOnceForEachItem",
        "jsCode": "const data = $input.item.json;\nconst url = data.data?.[0]?.url || data.data?.[0]?.b64_json || '';\nreturn [{ json: { image_urls: [url], job_id: $('Webhook Trigger').item.json.body.job_id } }];"
      },
      "id": "extract-single",
      "name": "Extract Single",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [920, 260]
    },
    {
      "parameters": {
        "method": "POST",
        "url": "={{ $('Webhook Trigger').item.json.body.callback_url }}",
        "sendHeaders": true,
        "headerParameters": {
          "parameters": [{ "name": "Content-Type", "value": "application/json" }]
        },
        "sendBody": true,
        "specifyBody": "json",
        "jsonBody": "={\n  \"job_id\":      \"{{ $('Webhook Trigger').item.json.body.job_id }}\",\n  \"status\":      \"done\",\n  \"result_urls\": {{ JSON.stringify($json.image_urls) }},\n  \"secret\":      \"{{ $('Webhook Trigger').item.json.body.secret }}\"\n}",
        "options": {}
      },
      "id": "callback-backend",
      "name": "Callback Backend",
      "type": "n8n-nodes-base.httpRequest",
      "typeVersion": 4.2,
      "position": [1360, 380]
    }
  ],
  "connections": {
    "Webhook Trigger":           { "main": [[{ "node": "Respond 202",    "type": "main", "index": 0 }, { "node": "Is Carousel?",          "type": "main", "index": 0 }]] },
    "Is Carousel?":              { "main": [[{ "node": "Split Carousel", "type": "main", "index": 0 }], [{ "node": "Together AI Single",    "type": "main", "index": 0 }]] },
    "Together AI Single":        { "main": [[{ "node": "Extract Single", "type": "main", "index": 0 }]] },
    "Extract Single":            { "main": [[{ "node": "Callback Backend", "type": "main", "index": 0 }]] },
    "Split Carousel":            { "main": [[{ "node": "Together AI Carousel Slide", "type": "main", "index": 0 }]] },
    "Together AI Carousel Slide":{ "main": [[{ "node": "Aggregate Carousel", "type": "main", "index": 0 }]] },
    "Aggregate Carousel":        { "main": [[{ "node": "Callback Backend", "type": "main", "index": 0 }]] }
  },
  "settings": { "executionOrder": "v1" }
}
```

---

## MODULE 06 — Carrousel

### Fonctionnalités
- 2 à 8 slides visuellement cohérentes
- Chaque slide a un prompt varié (slide N of X)
- Slides générées en parallèle dans n8n
- N URLs retournées dans result_urls
- Navigation slide par slide côté frontend
- Téléchargement de chaque slide

### frontend/src/components/SlideCounter.jsx

```jsx
export default function SlideCounter({ value, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm text-gray-600">Nombre de slides</label>
      <input
        type="range" min={2} max={8} step={1} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="flex-1"
      />
      <span className="text-sm font-medium w-6 text-center">{value}</span>
      <span className="text-xs text-gray-400">{value} crédits</span>
    </div>
  )
}
```

### frontend/src/components/ImageCard.jsx

```jsx
import { useState } from 'react'

export default function ImageCard({ urls = [], type }) {
  const [current, setCurrent] = useState(0)
  const isCarousel = urls.length > 1

  if (!urls.length) return null

  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
      <div className="relative">
        <img
          src={urls[current]}
          alt={`Visuel ${current + 1}`}
          className="w-full object-contain max-h-96"
        />
        {isCarousel && (
          <>
            <button
              onClick={() => setCurrent(i => Math.max(0, i - 1))}
              disabled={current === 0}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 text-white rounded-full w-8 h-8 flex items-center justify-center disabled:opacity-20"
            >&#8249;</button>
            <button
              onClick={() => setCurrent(i => Math.min(urls.length - 1, i + 1))}
              disabled={current === urls.length - 1}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 text-white rounded-full w-8 h-8 flex items-center justify-center disabled:opacity-20"
            >&#8250;</button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {urls.map((_, i) => (
                <button key={i} onClick={() => setCurrent(i)}
                  className={`w-2 h-2 rounded-full transition-colors ${i === current ? 'bg-white' : 'bg-white/40'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="p-3 flex items-center justify-between">
        <span className="text-xs text-gray-400">
          {isCarousel ? `Slide ${current + 1} / ${urls.length}` : type}
        </span>
        <a
          href={urls[current]}
          download={`styleflow_${type}_${current + 1}.jpg`}
          className="text-xs bg-teal-600 text-white px-3 py-1.5 rounded-lg hover:bg-teal-700"
        >
          Télécharger
        </a>
      </div>
    </div>
  )
}
```

---

## MODULE 07 — Texte libre sur image

### Fonctionnalités
- Ajouter plusieurs blocs de texte sur le visuel
- Chaque texte : contenu, position X% / Y%, taille, couleur, gras, alignement
- Prévisualisation en superposition sur placeholder
- Textes envoyés dans user_texts du body du job
- Stockés en JSONB dans jobs.user_text
- En MVP : affichés en overlay côté frontend. Incrustation réelle via Sharp.js en Phase 2.

### frontend/src/components/TextLayerEditor.jsx

```jsx
import { useState } from 'react'

const DEFAULT_LAYER = {
  id: '', text: '', x: 50, y: 80,
  size: 40, color: '#FFFFFF', bold: false, align: 'center'
}

export default function TextLayerEditor({ layers, onChange }) {
  const [form, setForm]       = useState({ ...DEFAULT_LAYER, id: Date.now().toString() })
  const [showForm, setShowForm] = useState(false)

  const addLayer = () => {
    if (!form.text.trim()) return
    onChange([...layers, { ...form }])
    setForm({ ...DEFAULT_LAYER, id: Date.now().toString() })
    setShowForm(false)
  }

  const removeLayer = (id) => onChange(layers.filter(l => l.id !== id))

  return (
    <div className="space-y-3">
      {layers.map(layer => (
        <div key={layer.id}
          className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
          <div>
            <span className="font-medium">"{layer.text}"</span>
            <span className="text-gray-400 ml-2">
              {layer.x}%, {layer.y}% — {layer.size}px
            </span>
          </div>
          <button onClick={() => removeLayer(layer.id)}
            className="text-red-400 hover:text-red-600 text-xs px-2">x</button>
        </div>
      ))}

      {showForm ? (
        <div className="border border-gray-200 rounded-xl p-4 space-y-3">
          <input
            type="text" placeholder="Votre texte..."
            value={form.text}
            onChange={e => setForm(f => ({ ...f, text: e.target.value }))}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500">Position X (%)</label>
              <input type="range" min={0} max={100} value={form.x}
                onChange={e => setForm(f => ({ ...f, x: +e.target.value }))} className="w-full" />
              <span className="text-xs text-gray-400">{form.x}%</span>
            </div>
            <div>
              <label className="text-xs text-gray-500">Position Y (%)</label>
              <input type="range" min={0} max={100} value={form.y}
                onChange={e => setForm(f => ({ ...f, y: +e.target.value }))} className="w-full" />
              <span className="text-xs text-gray-400">{form.y}%</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-gray-500">Taille (px)</label>
              <input type="range" min={12} max={120} value={form.size}
                onChange={e => setForm(f => ({ ...f, size: +e.target.value }))} className="w-full" />
              <span className="text-xs text-gray-400">{form.size}px</span>
            </div>
            <div>
              <label className="text-xs text-gray-500">Couleur</label>
              <input type="color" value={form.color}
                onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                className="w-full h-9 rounded cursor-pointer" />
            </div>
            <div>
              <label className="text-xs text-gray-500">Alignement</label>
              <select value={form.align}
                onChange={e => setForm(f => ({ ...f, align: e.target.value }))}
                className="w-full border rounded-lg px-2 py-2 text-sm">
                <option value="left">Gauche</option>
                <option value="center">Centre</option>
                <option value="right">Droite</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.bold}
              onChange={e => setForm(f => ({ ...f, bold: e.target.checked }))} />
            Texte en gras
          </label>
          <div className="flex gap-2">
            <button onClick={addLayer}
              className="bg-teal-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-teal-700">
              Ajouter
            </button>
            <button onClick={() => setShowForm(false)}
              className="border px-4 py-2 rounded-lg text-sm text-gray-600">
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)}
          className="w-full border-2 border-dashed border-gray-300 rounded-xl py-3 text-sm text-gray-500 hover:border-teal-400 hover:text-teal-600 transition-colors">
          + Ajouter un texte sur l'image
        </button>
      )}
    </div>
  )
}
```

---

## MODULE 08 — YouTube Thumbnails

### Fonctionnalités
- Type de job : thumbnail
- Format forcé 16:9 -> 1344x768 px
- Prompt enrichi automatiquement pour CTR
- 2 crédits par thumbnail

### Enrichissement prompt dans jobs.py

Déjà inclus dans le MODULE 04. Le backend ajoute automatiquement quand `type == "thumbnail"` :

```python
if body.type == "thumbnail":
    final_prompt = (
        f"YouTube thumbnail, highly expressive face in foreground, vivid saturated colors, "
        f"high contrast background, bold typography space reserved on right side. "
        f"{final_prompt}. Professional photography style, 16:9 format."
    )
```

### Règle frontend

Quand `type === 'thumbnail'` est sélectionné dans GeneratePage :
- Forcer `format = '16:9'`
- Masquer le sélecteur de format
- Afficher : `"Format YouTube forcé : 1344x768 px"`

---

## MODULE 09 — Crédits et Paiement

### Fonctionnalités
- Affichage du solde en temps réel dans la sidebar
- Vérification avant chaque génération
- Remboursement automatique si erreur
- Historique de consommation via la table jobs

### Barème complet

| Action | Crédits |
|--------|---------|
| single / story | 1 |
| thumbnail | 2 |
| carousel N slides | N (min 4) |
| Remboursement si erreur | +credits_used |

### Mise à jour du solde dans le frontend

```javascript
// Dans GeneratePage.jsx après POST /api/jobs
const { data } = await jobsAPI.create(payload)
updateCredits(data.credits_remaining)
```

### Packs de recharge Mobile Money

| Pack | Crédits | Prix FCFA |
|------|---------|-----------|
| Starter | 100 | 5 000 |
| Standard | 300 | 12 000 |
| Pro | 750 | 25 000 |
| Agence | 2 000 | 55 000 |
| Forfait YouTube | Illimité thumbnails | 15 000/mois |

> Route de recharge via FedaPay / CinetPay prévue en Phase 2.

---

## MODULE 10 — Layout et Navigation

### Fonctionnalités
- Sidebar fixe avec navigation
- Indicateur crédits avec barre de progression
- Nom de l'utilisateur connecté
- Bouton déconnexion
- PrivateRoute protège toutes les pages sauf /login

### frontend/src/App.jsx

```jsx
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store'
import LoginPage    from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import GeneratePage  from './pages/GeneratePage'
import ClientsPage   from './pages/ClientsPage'
import JobsPage      from './pages/JobsPage'
import Layout        from './components/Layout'

function PrivateRoute({ children }) {
  const token = useStore(s => s.token)
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  const { token, fetchMe } = useStore()
  useEffect(() => { if (token) fetchMe() }, [token])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
          <Route index           element={<DashboardPage />} />
          <Route path="generate" element={<GeneratePage />} />
          <Route path="clients"  element={<ClientsPage />} />
          <Route path="jobs"     element={<JobsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
```

### frontend/src/components/Layout.jsx

```jsx
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../store'

const NAV = [
  { to: '/',         label: 'Dashboard'  },
  { to: '/generate', label: 'Générer'    },
  { to: '/clients',  label: 'Clients'    },
  { to: '/jobs',     label: 'Historique' },
]

export default function Layout() {
  const { user, logout } = useStore()
  const navigate = useNavigate()

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col py-5 shrink-0">
        <div className="px-5 pb-5 border-b border-gray-100 mb-3">
          <p className="font-semibold text-teal-800 text-base">Style-Flow AI</p>
          <p className="text-xs text-gray-400 mt-0.5">MVP v1.0</p>
        </div>
        <nav className="flex-1">
          {NAV.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex items-center px-5 py-2.5 text-sm border-l-2 transition-colors
                 ${isActive
                   ? 'text-teal-800 font-medium bg-teal-50 border-teal-500'
                   : 'text-gray-500 border-transparent hover:bg-gray-50'}`
              }>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mx-4 mb-3 p-3 bg-gray-50 rounded-xl">
          <p className="text-xs text-gray-400 mb-1.5">Crédits restants</p>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-1.5">
            <div
              className="h-full bg-teal-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, ((user?.credits || 0) / 500) * 100)}%` }}
            />
          </div>
          <p className="text-sm font-semibold text-teal-800">
            {user?.credits ?? '...'} crédits
          </p>
        </div>
        <div className="px-5 border-t border-gray-100 pt-3">
          <p className="text-xs text-gray-500 mb-1">{user?.name}</p>
          <button onClick={() => { logout(); navigate('/login') }}
            className="text-xs text-gray-400 hover:text-gray-600">
            Déconnexion
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-7">
        <Outlet />
      </main>
    </div>
  )
}
```

---

## MODULE 11 — Page Generate

### Fonctionnalités
- Sélection client (charge Prompt Mère)
- Type : single / story / carousel / thumbnail
- Format (masqué si thumbnail)
- Nombre de slides (visible si carousel)
- Sujet libre (textarea 500 chars)
- Editeur textes libres positionnés (TextLayerEditor)
- Bouton Générer avec vérification crédits + disable
- Polling toutes les 3s via useJobPoller
- Affichage résultat avec ImageCard

### frontend/src/hooks/useJobPoller.js

```javascript
import { useState, useEffect, useRef } from 'react'
import { jobsAPI } from '../services/api'

export function useJobPoller(jobId) {
  const [job, setJob]   = useState(null)
  const intervalRef     = useRef(null)

  useEffect(() => {
    if (!jobId) return
    intervalRef.current = setInterval(async () => {
      try {
        const { data } = await jobsAPI.get(jobId)
        setJob(data)
        if (data.status === 'done' || data.status === 'error') {
          clearInterval(intervalRef.current)
        }
      } catch {
        clearInterval(intervalRef.current)
      }
    }, 3000)
    return () => clearInterval(intervalRef.current)
  }, [jobId])

  return job
}
```

### frontend/src/pages/GeneratePage.jsx

```jsx
import { useState, useEffect } from 'react'
import { useStore }               from '../store'
import { jobsAPI, clientsAPI }    from '../services/api'
import { useJobPoller }           from '../hooks/useJobPoller'
import TextLayerEditor            from '../components/TextLayerEditor'
import ImageCard                  from '../components/ImageCard'
import SlideCounter               from '../components/SlideCounter'

const TYPES   = ['single', 'story', 'carousel', 'thumbnail']
const FORMATS = ['1:1', '9:16', '16:9', '4:5']
const CREDITS = { single: 1, story: 1, thumbnail: 2, carousel: null }

export default function GeneratePage() {
  const { user, updateCredits } = useStore()

  const [clients,     setClients]     = useState([])
  const [clientId,    setClientId]    = useState('')
  const [type,        setType]        = useState('single')
  const [format,      setFormat]      = useState('1:1')
  const [slidesCount, setSlidesCount] = useState(4)
  const [subject,     setSubject]     = useState('')
  const [userTexts,   setUserTexts]   = useState([])
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState('')
  const [jobId,       setJobId]       = useState(null)

  const job = useJobPoller(jobId)

  useEffect(() => { clientsAPI.list().then(r => setClients(r.data)) }, [])
  useEffect(() => { if (type === 'thumbnail') setFormat('16:9') }, [type])

  const creditsNeeded = type === 'carousel' ? slidesCount : (CREDITS[type] || 1)
  const canGenerate   = user?.credits >= creditsNeeded && subject.trim() && !loading

  const handleGenerate = async () => {
    setLoading(true)
    setError('')
    setJobId(null)
    try {
      const { data } = await jobsAPI.create({
        client_id:    clientId || null,
        type,
        subject:      subject.trim(),
        format:       type === 'thumbnail' ? '16:9' : format,
        slides_count: type === 'carousel' ? slidesCount : 1,
        user_texts:   userTexts,
      })
      setJobId(data.job_id)
      updateCredits(data.credits_remaining)
    } catch (err) {
      setError(err.response?.data?.detail || 'Erreur lors de la génération')
      setLoading(false)
    }
  }

  useEffect(() => {
    if (job?.status === 'done' || job?.status === 'error') {
      setLoading(false)
      if (job.status === 'error') setError(job.error_msg || 'Erreur de génération')
    }
  }, [job?.status])

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Générer un visuel</h1>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Client (optionnel)</label>
        <select value={clientId} onChange={e => setClientId(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm">
          <option value="">Aucun client — style libre</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Type</label>
        <div className="grid grid-cols-4 gap-2">
          {TYPES.map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`py-2.5 rounded-xl text-sm font-medium border transition-colors
                ${type === t ? 'bg-teal-600 text-white border-teal-600'
                             : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'}`}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {type !== 'thumbnail' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Format</label>
          <div className="grid grid-cols-4 gap-2">
            {FORMATS.map(f => (
              <button key={f} onClick={() => setFormat(f)}
                className={`py-2.5 rounded-xl text-sm font-medium border transition-colors
                  ${format === f ? 'bg-teal-600 text-white border-teal-600'
                                 : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
      )}
      {type === 'thumbnail' && (
        <p className="text-xs text-gray-400 bg-gray-50 px-3 py-2 rounded-lg">
          Format YouTube forcé : 1344x768 px (16:9)
        </p>
      )}

      {type === 'carousel' && (
        <SlideCounter value={slidesCount} onChange={setSlidesCount} />
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Décrivez votre visuel</label>
        <textarea
          value={subject}
          onChange={e => setSubject(e.target.value)}
          maxLength={500} rows={3}
          placeholder="Ex: Un café fumant sur une terrasse au coucher du soleil..."
          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm resize-none"
        />
        <p className="text-xs text-gray-400 text-right mt-1">{subject.length}/500</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Textes sur l'image</label>
        <TextLayerEditor layers={userTexts} onChange={setUserTexts} />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleGenerate}
        disabled={!canGenerate}
        className="w-full bg-teal-600 text-white py-3.5 rounded-xl font-medium
                   hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed
                   transition-colors flex items-center justify-center gap-2">
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Génération en cours...
          </>
        ) : (
          `Générer — ${creditsNeeded} crédit${creditsNeeded > 1 ? 's' : ''}`
        )}
      </button>

      {job?.status === 'done' && job.result_urls?.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-teal-700">Visuel généré avec succès</p>
          <ImageCard urls={job.result_urls} type={type} />
        </div>
      )}
    </div>
  )
}
```

---

## MODULE 12 — Page Clients

### Fonctionnalités
- Liste tous les clients
- Formulaire création / modification
- Upload logo avec prévisualisation
- Saisie Prompt Mère
- Suppression avec confirmation

### frontend/src/pages/ClientsPage.jsx

```jsx
import { useState, useEffect } from 'react'
import { clientsAPI } from '../services/api'

export default function ClientsPage() {
  const [clients, setClients]   = useState([])
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState({ name: '', sector: '', brand_colors: [], prompt_mere: '' })
  const [logoFile, setLogoFile] = useState(null)
  const [saving, setSaving]     = useState(false)

  const load = () => clientsAPI.list().then(r => setClients(r.data))
  useEffect(() => { load() }, [])

  const openNew  = () => { setForm({ name: '', sector: '', brand_colors: [], prompt_mere: '' }); setEditing('new') }
  const openEdit = (c) => { setForm({ name: c.name, sector: c.sector || '', brand_colors: c.brand_colors || [], prompt_mere: c.prompt_mere || '' }); setEditing(c) }

  const save = async () => {
    setSaving(true)
    try {
      let client
      if (editing === 'new') {
        const r = await clientsAPI.create(form)
        client = r.data
      } else {
        await clientsAPI.update(editing.id, form)
        client = { ...editing, ...form }
      }
      if (logoFile) await clientsAPI.uploadLogo(client.id, logoFile)
      await load()
      setEditing(null)
      setLogoFile(null)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    if (!confirm('Supprimer ce client ?')) return
    await clientsAPI.delete(id)
    load()
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Clients</h1>
        <button onClick={openNew}
          className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-teal-700">
          + Nouveau client
        </button>
      </div>

      {editing && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">
            {editing === 'new' ? 'Nouveau client' : `Modifier — ${editing.name}`}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Nom *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="w-full border rounded-xl px-3 py-2 text-sm" placeholder="Nom du client" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Secteur</label>
              <input value={form.sector} onChange={e => setForm(f => ({ ...f, sector: e.target.value }))}
                className="w-full border rounded-xl px-3 py-2 text-sm" placeholder="Ex: Restauration" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Logo client</label>
            <input type="file" accept="image/*"
              onChange={e => setLogoFile(e.target.files[0])} className="text-sm" />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Prompt Mère (ADN visuel)</label>
            <textarea value={form.prompt_mere}
              onChange={e => setForm(f => ({ ...f, prompt_mere: e.target.value }))}
              rows={4} placeholder="Décrivez le style visuel de ce client..."
              className="w-full border rounded-xl px-3 py-2 text-sm resize-none" />
          </div>
          <div className="flex gap-2">
            <button onClick={save} disabled={!form.name || saving}
              className="bg-teal-600 text-white px-5 py-2 rounded-xl text-sm disabled:opacity-40">
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button onClick={() => setEditing(null)}
              className="border px-5 py-2 rounded-xl text-sm text-gray-600">
              Annuler
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {clients.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">
            Aucun client. Créez votre premier client pour commencer.
          </div>
        )}
        {clients.map(c => (
          <div key={c.id}
            className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-4">
            {c.logo_url
              ? <img src={c.logo_url} alt={c.name} className="w-12 h-12 rounded-xl object-contain bg-gray-50" />
              : <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center text-teal-700 font-bold text-lg">
                  {c.name[0]}
                </div>
            }
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-900">{c.name}</p>
              <p className="text-xs text-gray-400">{c.sector || 'Secteur non défini'}</p>
              {c.prompt_mere && (
                <p className="text-xs text-gray-400 truncate mt-0.5">
                  ADN: {c.prompt_mere.slice(0, 60)}...
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEdit(c)}
                className="text-xs border px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-50">
                Modifier
              </button>
              <button onClick={() => remove(c.id)}
                className="text-xs border border-red-200 px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-50">
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

---

## MODULE 13 — Page Dashboard

### Fonctionnalités
- Métriques : crédits restants, visuels générés, crédits ce mois, clients actifs
- 5 derniers jobs avec statut et miniature
- Lien rapide vers Generate

### frontend/src/pages/DashboardPage.jsx

```jsx
import { useState, useEffect }    from 'react'
import { useStore }               from '../store'
import { jobsAPI, clientsAPI }    from '../services/api'
import { Link }                   from 'react-router-dom'

const STATUS_STYLE = {
  done:       'bg-teal-50 text-teal-700',
  pending:    'bg-amber-50 text-amber-700',
  processing: 'bg-blue-50 text-blue-700',
  error:      'bg-red-50 text-red-700',
}

export default function DashboardPage() {
  const { user }                    = useStore()
  const [jobs, setJobs]             = useState([])
  const [clientCount, setCount]     = useState(0)

  useEffect(() => {
    jobsAPI.list().then(r => setJobs(r.data))
    clientsAPI.list().then(r => setCount(r.data.length))
  }, [])

  const doneJobs    = jobs.filter(j => j.status === 'done').length
  const now         = new Date()
  const thisMonth   = jobs.filter(j => {
    const d = new Date(j.created_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })
  const creditsUsed = thisMonth.reduce((a, j) => a + j.credits_used, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">
          Bonjour, {user?.name?.split(' ')[0]}
        </h1>
        <Link to="/generate"
          className="bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm hover:bg-teal-700">
          + Générer un visuel
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Crédits restants', value: user?.credits ?? '...', color: 'text-teal-700' },
          { label: 'Visuels générés',  value: doneJobs,                color: 'text-gray-900' },
          { label: 'Crédits ce mois',  value: creditsUsed,             color: 'text-gray-900' },
          { label: 'Clients actifs',   value: clientCount,             color: 'text-gray-900' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-2xl p-4">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className={`text-2xl font-semibold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 className="font-semibold text-gray-800">Dernières générations</h2>
          <Link to="/jobs" className="text-xs text-teal-600 hover:underline">Voir tout</Link>
        </div>
        {jobs.slice(0, 5).map(j => (
          <div key={j.id}
            className="flex items-center gap-4 px-5 py-3.5 border-b border-gray-50 last:border-0">
            {j.result_urls?.[0] && (
              <img src={j.result_urls[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-800 truncate">{j.prompt}</p>
              <p className="text-xs text-gray-400">{j.type} · {j.credits_used} crédit(s)</p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_STYLE[j.status] || ''}`}>
              {j.status}
            </span>
          </div>
        ))}
        {jobs.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-8">
            Aucune génération.{' '}
            <Link to="/generate" className="text-teal-600">Créer votre premier visuel</Link>
          </p>
        )}
      </div>
    </div>
  )
}
```

---

## MODULE 14 — Page Historique Jobs

### Fonctionnalités
- Liste des 50 derniers jobs
- Filtre par statut
- Prévisualisation image au clic
- Statut coloré

### frontend/src/pages/JobsPage.jsx

```jsx
import { useState, useEffect } from 'react'
import { jobsAPI }  from '../services/api'
import ImageCard    from '../components/ImageCard'

const FILTERS = ['tous', 'done', 'pending', 'error']
const STATUS_STYLE = {
  done:       'bg-teal-50 text-teal-700',
  pending:    'bg-amber-50 text-amber-700',
  processing: 'bg-blue-50 text-blue-700',
  error:      'bg-red-50 text-red-700',
}

export default function JobsPage() {
  const [jobs,   setJobs]   = useState([])
  const [filter, setFilter] = useState('tous')
  const [open,   setOpen]   = useState(null)

  useEffect(() => { jobsAPI.list().then(r => setJobs(r.data)) }, [])

  const filtered = filter === 'tous' ? jobs : jobs.filter(j => j.status === filter)

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <h1 className="text-2xl font-semibold text-gray-900">Historique</h1>
      <div className="flex gap-2">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-sm transition-colors
              ${filter === f ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {filtered.map(j => (
          <div key={j.id}>
            <div
              onClick={() => setOpen(open === j.id ? null : j.id)}
              className="flex items-center gap-4 px-5 py-4 border-b border-gray-50 cursor-pointer hover:bg-gray-50">
              {j.result_urls?.[0]
                ? <img src={j.result_urls[0]} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                : <div className="w-12 h-12 rounded-lg bg-gray-100 shrink-0" />
              }
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800 truncate">{j.prompt}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {j.type} · {j.credits_used} crédit(s) ·{' '}
                  {new Date(j.created_at).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium shrink-0 ${STATUS_STYLE[j.status] || ''}`}>
                {j.status}
              </span>
            </div>
            {open === j.id && j.result_urls?.length > 0 && (
              <div className="px-5 py-4 bg-gray-50 border-b border-gray-100">
                <ImageCard urls={j.result_urls} type={j.type} />
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-10">Aucun job trouvé.</p>
        )}
      </div>
    </div>
  )
}
```

---

## 9. Règles absolues pour l'IA

> Copier ces règles en tête de chaque session de codage IA.

### 9.1 Backend FastAPI

| Règle | Détail |
|-------|--------|
| async/await partout | Toutes les routes ET les accès DB sont async. Pas de SQLAlchemy synchrone. |
| Validation Pydantic | Chaque body de requête est un BaseModel. Jamais de dict brut. |
| Vérifier l'ownership | Un user ne voit QUE ses clients et ses jobs. Toujours filtrer par user_id. |
| Jamais de clés en dur | Toutes les clés viennent de os.getenv(). |
| Rembourser si erreur | Dans le callback n8n, si status=error, rembourser credits_used. |
| 402 si crédits insuffisants | Lever HTTPException(402) avant de créer le job. |
| Fire-and-forget pour n8n | Timeout 5s sur l'appel webhook. Retourner 202 sans attendre. |
| result_urls toujours liste | Toujours un tableau JSON, même pour 1 image. Jamais une string. |

### 9.2 Frontend React

| Règle | Détail |
|-------|--------|
| Zustand pour l'état global | user, token, credits dans le store. Pas de Context, pas de Redux. |
| Axios avec intercepteurs | Token JWT injecté automatiquement. Pas de header manuel par appel. |
| Polling toutes les 3s | useJobPoller avec setInterval. Pas de WebSocket. |
| Vérifier crédits avant envoi | Si user.credits < creditsNeeded -> message d'erreur, bouton bloqué. |
| Désactiver pendant génération | Bouton disabled + spinner tant que status=pending ou processing. |
| user_texts toujours tableau | Envoyer [] si vide, jamais null. |
| Proxy Vite | Tous les appels /api/* redirigés vers localhost:8000 par vite.config.js. |

### 9.3 n8n

| Règle | Détail |
|-------|--------|
| Répondre 202 immédiatement | Nœud Respond 202 connecté EN PREMIER, avant tout appel API. |
| Inclure le secret callback | Le payload callback vers le backend doit toujours inclure secret. |
| Gérer les erreurs API | Si Together AI echoue -> status=error dans le callback. |
| Clés via $env. | Utiliser $env.TOGETHER_API_KEY, jamais en dur. |
| Carrousel = boucle n8n | Générer N items avec Code JS, n8n boucle automatiquement. |

### 9.4 Règles générales

- Ne jamais régénérer un fichier entier pour corriger une petite erreur. Montrer uniquement la portion modifiée.
- Toujours vérifier que le package est dans requirements.txt ou package.json avant de l'importer.
- Les UUIDs sont générés côté serveur (DB ou Python). Jamais côté frontend.
- Le fichier .env ne doit jamais être commité. Vérifier .gitignore.
- Pour le MVP, pas de migrations DB. Modifier init.sql et recréer le conteneur si besoin.

---

## 10. Ordre d'implémentation

### Sprint 1 — Infrastructure (Jour 1)

| # | Tâche | Validation |
|---|-------|-----------|
| 1 | docker-compose up -d | pgAdmin accessible sur localhost:5050 |
| 2 | database.py + models.py | import sans erreur |
| 3 | auth_service.py | hash_password("test") retourne un hash bcrypt |
| 4 | auth.py + main.py | POST /api/auth/register crée un user en DB |
| 5 | LoginPage.jsx + store.js | Connexion depuis le browser, token dans localStorage |

### Sprint 2 — Clients (Jour 2)

| # | Tâche | Validation |
|---|-------|-----------|
| 6 | clients.py | GET /api/clients retourne [] pour un nouvel utilisateur |
| 7 | ClientsPage.jsx | Créer un client, le voir dans la liste |
| 8 | Upload logo Cloudinary | URL Cloudinary visible dans pgAdmin |

### Sprint 3 — Génération (Jours 3-4)

| # | Tâche | Validation |
|---|-------|-----------|
| 9 | Importer workflow dans n8n | Webhook actif, URL copiée dans .env |
| 10 | jobs.py | POST /api/jobs retourne {job_id, status:'pending'} |
| 11 | Tester n8n en isolation | POST manuel au webhook -> Together AI est appelé |
| 12 | Tester le callback | n8n callback -> job passe à status='done' en DB |
| 13 | useJobPoller.js | Statut mis à jour dans le browser toutes les 3s |
| 14 | GeneratePage.jsx base | Sujet + bouton + image résultat sans TextLayerEditor |
| 15 | TextLayerEditor.jsx | Textes ajoutés visibles dans le body du job |

### Sprint 4 — Finitions (Jour 5)

| # | Tâche | Validation |
|---|-------|-----------|
| 16 | Branche carrousel n8n | 3 slides -> 3 URLs dans result_urls |
| 17 | ImageCard.jsx | Navigation slides dans le browser |
| 18 | DashboardPage.jsx | Métriques et derniers jobs affichés |
| 19 | JobsPage.jsx | Historique avec filtres |
| 20 | Test end-to-end | Register -> client -> single -> carousel -> crédits |

---

## 11. Prompts prêts à l'emploi

### 11.1 Prompt de contexte — à envoyer EN PREMIER dans chaque session IA

```
Je travaille sur StyleFlow AI, une application web B2B de génération de visuels IA.

Stack complet :
- Frontend  : React 18 + Vite + Tailwind CSS (port 5173)
- Backend   : Python 3.12 + FastAPI (port 8000)
- Orche.    : n8n en Docker local (port 5678)
- DB        : PostgreSQL 16 en Docker (port 5432)
- Image IA  : Together AI FLUX.1 Schnell (gratuit 3 mois)
- Texte IA  : Google Gemini 2.0 Flash (free tier)
- Stockage  : Cloudinary Free

Règles strictes à respecter :
1. Backend : toujours async/await, validation Pydantic, vérifier user_id ownership
2. Frontend : Zustand pour le state, Axios avec intercepteurs, polling useJobPoller 3s
3. Jamais de clés API en dur — toujours os.getenv()
4. Les crédits sont débités AVANT génération et remboursés si erreur
5. result_urls est TOUJOURS un tableau JSON, même pour 1 image
6. user_texts est le tableau de textes libres positionnés (x%, y%) — jamais null
7. L'appel n8n est fire-and-forget (timeout 5s), retourner 202 sans attendre
```

### 11.2 Prompt pour générer un fichier

```
[Après avoir envoyé le prompt de contexte]

Génère le fichier [NOM DU FICHIER] pour StyleFlow AI.

Ce fichier doit :
- [Fonctionnalité 1]
- [Fonctionnalité 2]
- [Fonctionnalité 3]

Respecter toutes les règles du projet définies ci-dessus.
```

### 11.3 Prompt de debug

```
J'ai une erreur dans mon projet StyleFlow AI.

Erreur complète :
[COLLER L'ERREUR]

Fichier concerné : [NOM DU FICHIER]
Code actuel :
[COLLER LE CODE]

Contexte : backend port 8000, frontend port 5173, n8n port 5678, PostgreSQL Docker port 5432.
Garder toutes les règles du projet.
Ne pas réécrire tout le fichier — montrer uniquement la correction.
```

---

## 12. Dépannage

| Problème | Cause | Solution |
|----------|-------|----------|
| Connection refused port 5432 | PostgreSQL non démarré | `docker-compose up -d` puis `docker ps` |
| Module not found Python | venv non activé | `.\venv\Scripts\Activate.ps1` |
| CORS error dans le browser | FRONTEND_URL mal configuré | Vérifier `FRONTEND_URL=http://localhost:5173` dans .env |
| Job bloqué en pending | n8n arrêté ou workflow inactif | Vérifier n8n actif et workflow activé |
| 401 Unauthorized partout | Token expiré | Se déconnecter/reconnecter, vérifier SECRET_KEY dans .env |
| Callback n8n -> 403 | N8N_CALLBACK_SECRET différent | Vérifier secret identique dans .env et n8n |
| Images Together AI vides | Mauvais champ b64_json vs url | Vérifier nœud Extract dans n8n |
| Set-ExecutionPolicy error | Politique Windows restrictive | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| pgAdmin ne trouve pas la DB | Hostname incorrect | Utiliser `host.docker.internal` au lieu de `localhost` dans pgAdmin |
| pip non reconnu | Python pas dans PATH | Réinstaller Python en cochant Add Python to PATH |

---

*StyleFlow AI — Guide d'Implémentation v1.0 — Tchoumene Ngoufo Joel — Mars 2026*

ggggr 