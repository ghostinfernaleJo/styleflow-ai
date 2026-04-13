# STYLEFLOW AI — Guide d'Implémentation Complet v3.0

> **Stack** : React 18 + Vite · FastAPI Python · n8n (Docker local) · PostgreSQL (Docker)
> **Auteur** : Tchoumene Ngoufo Joel · **Version** : 3.0 · **Date** : Mars 2026
> **Principe directeur** : 3 clics maximum pour produire un visuel livrable.

---

## Table des matières

- [0. Vision & Workflow métier](#0-vision--workflow-métier)
- [1. Architecture technique](#1-architecture-technique)
- [2. Base de données — Schéma complet v3](#2-base-de-données--schéma-complet-v3)
- [3. Configuration Windows](#3-configuration-windows)
- [SECTION A — Fondations](#section-a--fondations)
  - [MODULE 01 — Auth](#module-01--auth)
  - [MODULE 02 — Clients & Charte graphique](#module-02--clients--charte-graphique)
  - [MODULE 03 — Brand Assets](#module-03--brand-assets)
- [SECTION B — Génération](#section-b--génération)
  - [MODULE 04 — Jobs & Génération](#module-04--jobs--génération)
  - [MODULE 05 — Workflow n8n](#module-05--workflow-n8n)
  - [MODULE 06 — Carrousel 8 slides](#module-06--carrousel-8-slides)
  - [MODULE 07 — Texte libre sur image](#module-07--texte-libre-sur-image)
  - [MODULE 08 — YouTube Thumbnails](#module-08--youtube-thumbnails)
- [SECTION C — Intelligence visuelle](#section-c--intelligence-visuelle)
  - [MODULE 09 — Reverse Prompting — Analyse images](#module-09--reverse-prompting--analyse-images)
  - [MODULE 10 — Prompt Builder à 3 niveaux](#module-10--prompt-builder-à-3-niveaux)
  - [MODULE 11 — Aperçu style avant génération](#module-11--aperçu-style-avant-génération)
  - [MODULE 12 — Historique des prompts](#module-12--historique-des-prompts)
- [SECTION D — Organisation & Livraison](#section-d--organisation--livraison)
  - [MODULE 13 — Projets par client](#module-13--projets-par-client)
  - [MODULE 14 — Dossiers automatiques](#module-14--dossiers-automatiques)
  - [MODULE 15 — Galerie + téléchargement ZIP](#module-15--galerie--téléchargement-zip)
  - [MODULE 16 — Nom de fichier intelligent](#module-16--nom-de-fichier-intelligent)
  - [MODULE 17 — Annotations & Statuts](#module-17--annotations--statuts)
  - [MODULE 18 — Duplication d'un job](#module-18--duplication-dun-job)
  - [MODULE 19 — Formats de livraison par client](#module-19--formats-de-livraison-par-client)
  - [MODULE 20 — Templates de prompt réutilisables](#module-20--templates-de-prompt-réutilisables)
- [SECTION E — Calendrier éditorial](#section-e--calendrier-éditorial)
  - [MODULE 21 — Import calendrier éditorial](#module-21--import-calendrier-éditorial)
  - [MODULE 22 — Gestion des tâches](#module-22--gestion-des-tâches)
  - [MODULE 23 — Alertes & Dashboard intelligent](#module-23--alertes--dashboard-intelligent)
  - [MODULE 24 — Générer depuis un brief](#module-24--générer-depuis-un-brief)
- [SECTION F — Frontend complet](#section-f--frontend-complet)
  - [MODULE 25 — Layout & Navigation 5 sections](#module-25--layout--navigation-5-sections)
  - [MODULE 26 — Page Aujourd'hui](#module-26--page-aujourdhui)
  - [MODULE 27 — Page Générer](#module-27--page-générer)
  - [MODULE 28 — Page Clients](#module-28--page-clients)
  - [MODULE 29 — Page Projets & Galerie](#module-29--page-projets--galerie)
  - [MODULE 30 — Page Calendrier](#module-30--page-calendrier)
- [9. Règles absolues pour l'IA](#9-règles-absolues-pour-lia)
- [10. Ordre d'implémentation — 6 Sprints](#10-ordre-dimplémentation--6-sprints)
- [11. Prompts prêts à l'emploi](#11-prompts-prêts-à-lemploi)
- [12. Dépannage](#12-dépannage)

---

## 0. Vision & Workflow métier

### Contexte réel

Designer graphique en agence de communication digitale. Production quotidienne de flyers, posts, stories, carousels et thumbnails YouTube pour plusieurs clients. Chaque client a son propre style visuel. Les briefs arrivent en Word, PDF ou Excel.

### Le workflow cible — 3 clics pour livrer

```
MATIN — Tu ouvres StyleFlow AI
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Page "Aujourd'hui" affiche :

🔴 URGENT  Radio Top FM — Flyer Concert Gospel
           Story 9:16 · "Concert 15 avril, 18h"
           [→ Générer maintenant]

🟠 NORMAL  Café Premium — Carousel Thés Bio
           8 slides 1:1 · "Nouvelle gamme thés bio"
           [→ Générer maintenant]

CLIC 1 — Tu cliques "Générer maintenant"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Page Générer s'ouvre, TOUT est pré-rempli :
  ✓ Client : Radio Top FM
  ✓ Style actif : Prompt Mère Radio Top FM
  ✓ Type : Story · Format : 9:16
  ✓ Sujet : "Concert Gospel 15 avril, portes ouvertes 18h"
  ✓ Aperçu du style : couleurs + logo visibles

CLIC 2 — Tu cliques "Générer — 1 crédit"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
30 secondes plus tard → visuel généré
Rangé automatiquement dans :
  Radio Top FM / Concert Gospel / Story

CLIC 3 — Tu cliques "Télécharger"
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Fichier : RadioTopFM_ConcertGospel_Story_v1.jpg
Tâche passée en "Livré" automatiquement ✓
```

### Les 5 grandes sections de l'UI

| Section | Rôle | Usage |
|---------|------|-------|
| **Aujourd'hui** | Tâches du jour, alertes, accès rapide | Chaque matin |
| **Générer** | Création libre ou depuis brief | Production |
| **Clients** | Charte, style, images de référence | Configuration |
| **Projets** | Galerie, dossiers, ZIP, annotations | Organisation |
| **Calendrier** | Import briefs, vue mensuelle, suivi | Planification |

---

## 1. Architecture technique

```
┌─────────────────────────────────────────────────────────┐
│  React 18 + Vite + Tailwind  :5173                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │Aujourd'hui│ │ Générer  │ │ Clients  │ │Calendrier│  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
└───────────────────────┬─────────────────────────────────┘
                        │ /api/*
┌───────────────────────▼─────────────────────────────────┐
│  FastAPI Python 3.12  :8000                             │
│  auth · clients · jobs · projects · tasks · assets      │
└──────────┬────────────────────────────────┬─────────────┘
           │ webhook                         │ async
┌──────────▼──────────┐         ┌───────────▼─────────────┐
│  n8n Docker  :5678  │         │  PostgreSQL 16  :5432    │
│  FLUX.1 + Gemini    │         │  pgAdmin :5050           │
└──────────┬──────────┘         └─────────────────────────┘
           │ APIs cloud
┌──────────▼──────────────────────────────────────────────┐
│  Together AI · Gemini 2.0 Flash · Cloudinary            │
└─────────────────────────────────────────────────────────┘
```

### APIs et coûts

| API | Usage | Gratuit | Coût après |
|-----|-------|---------|------------|
| Together AI FLUX.1 | Génération images | 3 mois illimité | $0,003/img ~1,7 FCFA |
| Gemini 2.0 Flash | Analyse images + parsing briefs | 1 000 req/jour | $0,075/1M tokens |
| Cloudinary | Stockage images + références | 25 crédits/mois | $89/mois |

---

## 2. Base de données — Schéma complet v3

### init.sql

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────
-- UTILISATEURS
-- ─────────────────────────────────────────────
CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email         VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name          VARCHAR(255) NOT NULL,
    credits       INTEGER NOT NULL DEFAULT 100,
    created_at    TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CLIENTS
-- ─────────────────────────────────────────────
CREATE TABLE clients (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    sector          VARCHAR(100),
    logo_url        VARCHAR(500),
    -- Charte graphique
    color_primary   VARCHAR(7)   DEFAULT '#000000',
    color_secondary VARCHAR(7)   DEFAULT '#FFFFFF',
    color_accent    VARCHAR(7),
    font_primary    VARCHAR(100),
    font_secondary  VARCHAR(100),
    font_primary_url   VARCHAR(500),
    font_secondary_url VARCHAR(500),
    -- Style IA
    prompt_mere     TEXT,
    -- Formats de livraison configurés pour ce client
    delivery_formats JSONB DEFAULT '["1:1"]',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- IMAGES DE REFERENCE (Reverse Prompting)
-- ─────────────────────────────────────────────
CREATE TABLE reference_images (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id    UUID REFERENCES clients(id) ON DELETE CASCADE,
    url          VARCHAR(500) NOT NULL,
    extracted_prompt TEXT,
    is_active    BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- HISTORIQUE DES PROMPTS MERE
-- ─────────────────────────────────────────────
CREATE TABLE prompt_history (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id   UUID REFERENCES clients(id) ON DELETE CASCADE,
    prompt      TEXT NOT NULL,
    source      VARCHAR(50) DEFAULT 'manual',
    created_at  TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- REGLES DE PROMPT (3 niveaux)
-- ─────────────────────────────────────────────
CREATE TABLE prompt_rules (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
    level        VARCHAR(20) NOT NULL,  -- global | client | type
    client_id    UUID REFERENCES clients(id) ON DELETE CASCADE,
    visual_type  VARCHAR(50),           -- flyer | story | carousel | thumbnail | post
    -- Règles
    style_rule        TEXT,
    message_structure TEXT,
    text_zone_rule    TEXT,
    color_rule        TEXT,
    technical_rule    TEXT,
    created_at   TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- TEMPLATES DE PROMPT
-- ─────────────────────────────────────────────
CREATE TABLE prompt_templates (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
    client_id   UUID REFERENCES clients(id) ON DELETE SET NULL,
    name        VARCHAR(255) NOT NULL,
    visual_type VARCHAR(50),
    prompt      TEXT NOT NULL,
    usage_count INTEGER DEFAULT 0,
    created_at  TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- PROJETS
-- ─────────────────────────────────────────────
CREATE TABLE projects (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
    client_id   UUID REFERENCES clients(id) ON DELETE CASCADE,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    status      VARCHAR(30) DEFAULT 'active',
    created_at  TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CALENDRIER EDITORIAL — TACHES
-- ─────────────────────────────────────────────
CREATE TABLE editorial_tasks (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
    client_id    UUID REFERENCES clients(id) ON DELETE SET NULL,
    project_id   UUID REFERENCES projects(id) ON DELETE SET NULL,
    title        VARCHAR(255) NOT NULL,
    brief        TEXT,
    caption      TEXT,
    visual_type  VARCHAR(50),   -- flyer | story | carousel | thumbnail | post
    format       VARCHAR(10),   -- 1:1 | 9:16 | 16:9 | 4:5
    due_date     DATE NOT NULL,
    priority     VARCHAR(20) DEFAULT 'normal',  -- urgent | normal | low
    status       VARCHAR(20) DEFAULT 'todo',    -- todo | in_progress | done | late
    job_id       UUID,          -- lien vers le job généré
    source       VARCHAR(20) DEFAULT 'manual',  -- manual | import
    created_at   TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- JOBS DE GENERATION
-- ─────────────────────────────────────────────
CREATE TABLE jobs (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
    client_id     UUID REFERENCES clients(id) ON DELETE SET NULL,
    project_id    UUID REFERENCES projects(id) ON DELETE SET NULL,
    task_id       UUID REFERENCES editorial_tasks(id) ON DELETE SET NULL,
    type          VARCHAR(50) NOT NULL,
    status        VARCHAR(30) NOT NULL DEFAULT 'pending',
    prompt        TEXT NOT NULL,
    prompt_final  TEXT,         -- prompt assemblé avec toutes les règles
    user_text     JSONB DEFAULT '[]',
    slides_count  INTEGER DEFAULT 1,
    format        VARCHAR(10) DEFAULT '1:1',
    result_urls   JSONB DEFAULT '[]',
    credits_used  INTEGER DEFAULT 1,
    annotation    TEXT,         -- note sur la création
    is_duplicate  BOOLEAN DEFAULT FALSE,
    parent_job_id UUID,         -- si c'est une duplication
    error_msg     TEXT,
    created_at    TIMESTAMP DEFAULT NOW(),
    completed_at  TIMESTAMP
);

-- ─────────────────────────────────────────────
-- BRAND ASSETS
-- ─────────────────────────────────────────────
CREATE TABLE brand_assets (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id  UUID REFERENCES clients(id) ON DELETE CASCADE,
    type       VARCHAR(50) NOT NULL,  -- logo | font | element
    name       VARCHAR(255),
    url        VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- INDEX
-- ─────────────────────────────────────────────
CREATE INDEX idx_jobs_user_id          ON jobs(user_id);
CREATE INDEX idx_jobs_status           ON jobs(status);
CREATE INDEX idx_jobs_client_id        ON jobs(client_id);
CREATE INDEX idx_jobs_project_id       ON jobs(project_id);
CREATE INDEX idx_clients_user_id       ON clients(user_id);
CREATE INDEX idx_projects_client_id    ON projects(client_id);
CREATE INDEX idx_tasks_due_date        ON editorial_tasks(due_date);
CREATE INDEX idx_tasks_status          ON editorial_tasks(status);
CREATE INDEX idx_tasks_client_id       ON editorial_tasks(client_id);
CREATE INDEX idx_ref_images_client_id  ON reference_images(client_id);

-- ─────────────────────────────────────────────
-- COMPTE DEMO
-- ─────────────────────────────────────────────
INSERT INTO users (email, name, password_hash, credits)
VALUES (
    'demo@styleflow.local',
    'Agence Demo',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMlJesggkArA.l9R6U1r7hxIqy',
    500
);
```

### Schéma des relations

```
users
  ├── clients
  │     ├── reference_images
  │     ├── prompt_history
  │     ├── brand_assets
  │     ├── projects
  │     │     └── editorial_tasks
  │     └── prompt_rules (level=client)
  ├── prompt_rules (level=global)
  ├── prompt_templates
  └── jobs
        ├── → client_id
        ├── → project_id
        └── → task_id
```

---

## 3. Configuration Windows

### 3.1 docker-compose.yml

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

### 3.2 backend/.env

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
```

### 3.3 requirements.txt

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
python-docx==1.1.0
openpyxl==3.1.2
PyMuPDF==1.24.0
google-generativeai==0.7.2
```

### 3.4 package.json frontend

```json
{
  "name": "styleflow-frontend",
  "private": true,
  "version": "3.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.26.2",
    "axios": "^1.7.7",
    "zustand": "^5.0.0",
    "jszip": "^3.10.1",
    "file-saver": "^2.0.5",
    "react-calendar": "^5.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.1",
    "vite": "^5.4.8",
    "tailwindcss": "^3.4.13",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47"
  }
}
```

### 3.5 vite.config.js

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  }
})
```

---

## SECTION A — Fondations

## MODULE 01 — Auth

### Routes

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/api/auth/register` | Non | Créer compte |
| POST | `/api/auth/login` | Non | Connexion JWT |
| GET | `/api/auth/me` | Oui | User + crédits |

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

def hash_password(p): return pwd_context.hash(p)
def verify_password(plain, hashed): return pwd_context.verify(plain, hashed)

def create_access_token(data: dict) -> str:
    payload = {**data, "exp": datetime.utcnow() + timedelta(hours=EXPIRE_HOURS)}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    exc = HTTPException(401, "Token invalide", headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if not user_id: raise exc
    except JWTError:
        raise exc
    r = await db.execute(select(User).where(User.id == user_id))
    user = r.scalar_one_or_none()
    if not user: raise exc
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
from app.services.auth_service import hash_password, verify_password, create_access_token, get_current_user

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
    return {"access_token": create_access_token({"sub": str(user.id)}),
            "token_type": "bearer", "name": user.name, "credits": user.credits}

@router.post("/login")
async def login(body: LoginBody, db: AsyncSession = Depends(get_db)):
    r = await db.execute(select(User).where(User.email == body.email))
    user = r.scalar_one_or_none()
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(401, "Email ou mot de passe incorrect")
    return {"access_token": create_access_token({"sub": str(user.id)}),
            "token_type": "bearer", "name": user.name, "credits": user.credits}

@router.get("/me")
async def me(u: User = Depends(get_current_user)):
    return {"id": str(u.id), "email": u.email, "name": u.name, "credits": u.credits}
```

---

## MODULE 02 — Clients & Charte graphique

### Fonctionnalités
- CRUD complet clients
- Charte graphique : couleurs primaire / secondaire / accent
- Polices : upload .ttf/.otf → stocké Cloudinary
- Logo : upload → Cloudinary
- Formats de livraison par défaut
- Prompt Mère (saisi manuellement ou extrait par Gemini)

### Routes

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/clients` | Liste clients |
| POST | `/api/clients` | Créer |
| PUT | `/api/clients/{id}` | Modifier |
| DELETE | `/api/clients/{id}` | Supprimer |
| POST | `/api/clients/{id}/logo` | Upload logo |
| POST | `/api/clients/{id}/font` | Upload police |
| PUT | `/api/clients/{id}/prompt` | Modifier Prompt Mère |

### app/routers/clients.py

```python
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import List, Optional
import cloudinary, cloudinary.uploader, os
from app.database import get_db
from app.models.models import Client, PromptHistory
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
    color_primary: str = "#000000"
    color_secondary: str = "#FFFFFF"
    color_accent: Optional[str] = None
    font_primary: Optional[str] = None
    font_secondary: Optional[str] = None
    prompt_mere: Optional[str] = None
    delivery_formats: List[str] = ["1:1"]

class PromptBody(BaseModel):
    prompt: str
    source: str = "manual"

def _serialize(c):
    return {
        "id": str(c.id), "name": c.name, "sector": c.sector,
        "logo_url": c.logo_url,
        "color_primary": c.color_primary, "color_secondary": c.color_secondary,
        "color_accent": c.color_accent,
        "font_primary": c.font_primary, "font_secondary": c.font_secondary,
        "font_primary_url": c.font_primary_url,
        "prompt_mere": c.prompt_mere,
        "delivery_formats": c.delivery_formats,
        "created_at": c.created_at.isoformat()
    }

@router.get("/")
async def list_clients(db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.user_id == u.id))
    return [_serialize(c) for c in r.scalars().all()]

@router.post("/", status_code=201)
async def create_client(body: ClientBody, db=Depends(get_db), u=Depends(get_current_user)):
    c = Client(user_id=u.id, **body.model_dump())
    db.add(c)
    await db.commit()
    await db.refresh(c)
    return _serialize(c)

@router.put("/{client_id}")
async def update_client(client_id: str, body: ClientBody,
                        db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    for k, v in body.model_dump().items():
        setattr(c, k, v)
    await db.commit()
    return _serialize(c)

@router.delete("/{client_id}", status_code=204)
async def delete_client(client_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    await db.delete(c)
    await db.commit()

@router.post("/{client_id}/logo")
async def upload_logo(client_id: str, file: UploadFile = File(...),
                      db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    result = cloudinary.uploader.upload(
        await file.read(), folder=f"styleflow/logos/{client_id}",
        public_id="logo", overwrite=True
    )
    c.logo_url = result["secure_url"]
    await db.commit()
    return {"logo_url": c.logo_url}

@router.post("/{client_id}/font")
async def upload_font(client_id: str, font_role: str = "primary",
                      file: UploadFile = File(...),
                      db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    result = cloudinary.uploader.upload(
        await file.read(), folder=f"styleflow/fonts/{client_id}",
        resource_type="raw", public_id=f"font_{font_role}", overwrite=True
    )
    if font_role == "primary":
        c.font_primary_url = result["secure_url"]
    else:
        c.font_secondary_url = result["secure_url"]
    await db.commit()
    return {"font_url": result["secure_url"]}

@router.put("/{client_id}/prompt")
async def update_prompt(client_id: str, body: PromptBody,
                        db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    c = r.scalar_one_or_none()
    if not c: raise HTTPException(404, "Client introuvable")
    # Sauvegarder l'ancien dans l'historique
    if c.prompt_mere:
        hist = PromptHistory(client_id=c.id, prompt=c.prompt_mere, source="manual")
        db.add(hist)
    c.prompt_mere = body.prompt
    await db.commit()
    return {"prompt_mere": c.prompt_mere}
```

---

## MODULE 09 — Reverse Prompting — Analyse images

### Fonctionnalités
- Upload 1 à 10 images de référence par client (flyers existants, visuels approuvés)
- Gemini 2.0 Flash Vision analyse chaque image
- Extrait : palette, style, lumière, composition, grain, typographie
- Si plusieurs images → Gemini fusionne en 1 Prompt Mère cohérent
- Résultat affiché et modifiable avant sauvegarde
- Sauvegarde dans `clients.prompt_mere` + historique dans `prompt_history`

### Route backend — app/routers/reverse_prompt.py

```python
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import cloudinary, cloudinary.uploader
import google.generativeai as genai
import os, base64
from app.database import get_db
from app.models.models import Client, ReferenceImage, PromptHistory
from app.services.auth_service import get_current_user

router = APIRouter()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

ANALYSIS_PROMPT = """
Tu es un expert en direction artistique et prompt engineering pour la génération d'images IA.

Analyse cette image et extrais son ADN visuel en détaillant :
1. PALETTE : couleurs dominantes (codes hex si possible), ambiance colorimétrique
2. STYLE : style photographique ou illustratif, références visuelles
3. LUMIERE : type d'éclairage, direction, intensité, température
4. COMPOSITION : mise en page, zones vides, hiérarchie visuelle
5. TYPOGRAPHIE : style de texte visible, placement, taille relative
6. AMBIANCE : émotion générale, public cible, secteur d'activité

Retourne un prompt de génération d'image optimisé pour reproduire ce style.
Le prompt doit être en anglais, précis, utilisable directement dans FLUX.1.
Format : un seul paragraphe de 3-5 lignes, sans liste, sans numérotation.
"""

FUSION_PROMPT = """
Tu es un expert en direction artistique.
Voici {n} analyses de visuels appartenant au même client.
Fusionne ces analyses en UN SEUL prompt de génération d'image qui capture
le style visuel cohérent de ce client.
Le prompt doit être en anglais, 3-5 lignes, utilisable dans FLUX.1.

Analyses :
{analyses}

Retourne uniquement le prompt fusionné, sans explication.
"""

@router.post("/{client_id}/analyze")
async def analyze_reference_images(
    client_id: str,
    files: List[UploadFile] = File(...),
    db: AsyncSession = Depends(get_db),
    u=Depends(get_current_user)
):
    r = await db.execute(select(Client).where(Client.id == client_id, Client.user_id == u.id))
    client = r.scalar_one_or_none()
    if not client: raise HTTPException(404, "Client introuvable")
    if len(files) > 10: raise HTTPException(400, "Maximum 10 images")

    model = genai.GenerativeModel("gemini-2.0-flash-exp")
    extracted_prompts = []
    saved_urls = []

    for file in files:
        contents = await file.read()
        # Upload sur Cloudinary pour stockage
        result = cloudinary.uploader.upload(
            contents, folder=f"styleflow/references/{client_id}"
        )
        saved_urls.append(result["secure_url"])
        # Analyse Gemini Vision
        image_part = {"mime_type": file.content_type, "data": base64.b64encode(contents).decode()}
        response = model.generate_content([ANALYSIS_PROMPT, image_part])
        extracted_prompts.append(response.text.strip())

    # Fusion si plusieurs images
    if len(extracted_prompts) == 1:
        final_prompt = extracted_prompts[0]
    else:
        fusion_input = FUSION_PROMPT.format(
            n=len(extracted_prompts),
            analyses="\n\n---\n\n".join(extracted_prompts)
        )
        fusion_response = model.generate_content(fusion_input)
        final_prompt = fusion_response.text.strip()

    # Sauvegarder les images de référence en DB
    for i, url in enumerate(saved_urls):
        ref = ReferenceImage(
            client_id=client_id,
            url=url,
            extracted_prompt=extracted_prompts[i]
        )
        db.add(ref)

    await db.commit()

    return {
        "extracted_prompts": extracted_prompts,
        "suggested_prompt_mere": final_prompt,
        "image_urls": saved_urls
    }

@router.get("/{client_id}/references")
async def list_references(client_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(
        select(ReferenceImage).where(ReferenceImage.client_id == client_id)
    )
    return [{"id": str(ref.id), "url": ref.url,
             "extracted_prompt": ref.extracted_prompt,
             "is_active": ref.is_active}
            for ref in r.scalars().all()]

@router.get("/{client_id}/prompt-history")
async def get_prompt_history(client_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(
        select(PromptHistory)
        .where(PromptHistory.client_id == client_id)
        .order_by(PromptHistory.created_at.desc())
        .limit(20)
    )
    return [{"id": str(h.id), "prompt": h.prompt,
             "source": h.source, "created_at": h.created_at.isoformat()}
            for h in r.scalars().all()]
```

---

## MODULE 10 — Prompt Builder à 3 niveaux

### Principe
Les 3 niveaux s'assemblent automatiquement. L'utilisateur ne voit que le résultat final, modifiable.

```
Niveau GLOBAL  →  règles qui s'appliquent à TOUS les visuels
      +
Niveau CLIENT  →  règles spécifiques à Radio Top FM (écrase global si conflit)
      +
Niveau TYPE    →  règles spécifiques aux Thumbnails (écrase client si conflit)
      =
PROMPT FINAL   →  assemblé automatiquement, affiché avant génération
```

### Exemple concret

```
Global : "Always leave 20% bottom zone for text overlay. High quality photography."

Client Radio Top FM : "Warm color palette with deep reds and oranges.
Bold modern typography. Energetic concert atmosphere."

Type Thumbnail : "Expressive face in foreground taking 60% of frame.
Saturated colors. High contrast. Space reserved right side for text."

── Prompt final assemblé ──────────────────────────────────────────────
Concert Gospel April 15th, church event poster.
Warm color palette with deep reds and oranges, bold modern typography,
energetic concert atmosphere. Expressive face in foreground taking 60%
of frame, saturated colors, high contrast, space reserved right side
for text. Always leave 20% bottom zone for text overlay.
High quality photography, 16:9 format.
───────────────────────────────────────────────────────────────────────
```

### Routes

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/api/prompt-rules` | Liste toutes les règles |
| POST | `/api/prompt-rules` | Créer une règle |
| PUT | `/api/prompt-rules/{id}` | Modifier |
| DELETE | `/api/prompt-rules/{id}` | Supprimer |
| POST | `/api/prompt-rules/assemble` | Assembler le prompt final |

### app/routers/prompt_rules.py

```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from app.models.models import PromptRule, Client
from app.services.auth_service import get_current_user

router = APIRouter()

class RuleBody(BaseModel):
    level: str                    # global | client | type
    client_id: Optional[str] = None
    visual_type: Optional[str] = None
    style_rule: Optional[str] = None
    message_structure: Optional[str] = None
    text_zone_rule: Optional[str] = None
    color_rule: Optional[str] = None
    technical_rule: Optional[str] = None

class AssembleBody(BaseModel):
    client_id: Optional[str] = None
    visual_type: Optional[str] = None
    subject: str
    prompt_mere: Optional[str] = None

@router.get("/")
async def list_rules(db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(PromptRule).where(PromptRule.user_id == u.id))
    return [{"id": str(rule.id), "level": rule.level,
             "client_id": str(rule.client_id) if rule.client_id else None,
             "visual_type": rule.visual_type,
             "style_rule": rule.style_rule,
             "message_structure": rule.message_structure,
             "text_zone_rule": rule.text_zone_rule,
             "color_rule": rule.color_rule,
             "technical_rule": rule.technical_rule}
            for rule in r.scalars().all()]

@router.post("/", status_code=201)
async def create_rule(body: RuleBody, db=Depends(get_db), u=Depends(get_current_user)):
    rule = PromptRule(user_id=u.id, **body.model_dump())
    db.add(rule)
    await db.commit()
    await db.refresh(rule)
    return {"id": str(rule.id), "level": rule.level}

@router.post("/assemble")
async def assemble_prompt(body: AssembleBody, db=Depends(get_db), u=Depends(get_current_user)):
    """
    Assemble le prompt final en combinant :
    1. Prompt Mère du client
    2. Règles globales
    3. Règles client
    4. Règles type de visuel
    5. Sujet saisi par l'utilisateur
    """
    parts = []

    # Prompt Mère du client
    if body.prompt_mere:
        parts.append(body.prompt_mere)

    # Règles globales
    r_global = await db.execute(
        select(PromptRule).where(PromptRule.user_id == u.id, PromptRule.level == "global")
    )
    for rule in r_global.scalars().all():
        for field in ["style_rule", "message_structure", "text_zone_rule",
                      "color_rule", "technical_rule"]:
            val = getattr(rule, field)
            if val: parts.append(val)

    # Règles client
    if body.client_id:
        r_client = await db.execute(
            select(PromptRule).where(
                PromptRule.user_id == u.id,
                PromptRule.level == "client",
                PromptRule.client_id == body.client_id
            )
        )
        for rule in r_client.scalars().all():
            for field in ["style_rule", "message_structure", "text_zone_rule",
                          "color_rule", "technical_rule"]:
                val = getattr(rule, field)
                if val: parts.append(val)

    # Règles type de visuel
    if body.visual_type:
        r_type = await db.execute(
            select(PromptRule).where(
                PromptRule.user_id == u.id,
                PromptRule.level == "type",
                PromptRule.visual_type == body.visual_type
            )
        )
        for rule in r_type.scalars().all():
            for field in ["style_rule", "message_structure", "text_zone_rule",
                          "color_rule", "technical_rule"]:
                val = getattr(rule, field)
                if val: parts.append(val)

    # Sujet
    parts.append(body.subject)

    final_prompt = ". ".join(p.strip().rstrip(".") for p in parts if p.strip())
    return {"prompt_final": final_prompt, "parts_count": len(parts)}
```

---

## MODULE 04 — Jobs & Génération

### Crédits par type

| Type | Crédits |
|------|---------|
| single / flyer / post | 1 |
| story | 1 |
| thumbnail | 2 |
| carousel (8 slides) | 8 |

### Formats et dimensions

| Format | Dimensions | Usage |
|--------|-----------|-------|
| `1:1` | 1024x1024 | Post Instagram carré |
| `9:16` | 768x1344 | Story / Reels / TikTok |
| `16:9` | 1344x768 | YouTube Thumbnail |
| `4:5` | 896x1120 | Post portrait |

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
from app.models.models import Job, User, Client, EditorialTask, Project
from app.services.auth_service import get_current_user

router = APIRouter()

CREDITS_MAP = {"single": 1, "flyer": 1, "post": 1, "story": 1, "thumbnail": 2, "carousel": 8}
FORMAT_DIMS = {"1:1": "1024x1024", "9:16": "768x1344", "16:9": "1344x768", "4:5": "896x1120"}

class TextLayer(BaseModel):
    text: str
    x: float = 50
    y: float = 80
    size: int = 40
    color: str = "#FFFFFF"
    bold: bool = True
    align: str = "center"

class CreateJobBody(BaseModel):
    client_id:    Optional[str] = None
    project_id:   Optional[str] = None
    task_id:      Optional[str] = None
    type:         str
    subject:      str
    prompt_final: Optional[str] = None   # prompt assemblé par le Prompt Builder
    format:       str = "1:1"
    slides_count: int = 1
    user_texts:   List[TextLayer] = []

class N8NCallback(BaseModel):
    job_id:      str
    status:      str
    result_urls: List[str] = []
    error_msg:   Optional[str] = None
    secret:      str

class DuplicateBody(BaseModel):
    job_id: str
    new_subject: Optional[str] = None

@router.post("/", status_code=202)
async def create_job(body: CreateJobBody,
                     db: AsyncSession = Depends(get_db),
                     u: User = Depends(get_current_user)):

    credits_needed = CREDITS_MAP.get(body.type, 1)
    if body.type == "carousel":
        credits_needed = max(8, body.slides_count)

    if u.credits < credits_needed:
        raise HTTPException(402, f"Crédits insuffisants ({u.credits} dispo, {credits_needed} requis)")

    # Récupérer les infos client
    prompt_final = body.prompt_final or body.subject
    client_logo = None
    client_name = None
    project_name = None

    if body.client_id:
        r = await db.execute(select(Client).where(Client.id == body.client_id, Client.user_id == u.id))
        c = r.scalar_one_or_none()
        if c:
            client_logo = c.logo_url
            client_name = c.name
            if not body.prompt_final:
                style = c.prompt_mere or ""
                prompt_final = f"{style}. {body.subject}".strip(". ") if style else body.subject

    if body.project_id:
        r = await db.execute(select(Project).where(Project.id == body.project_id))
        p = r.scalar_one_or_none()
        if p: project_name = p.name

    # Enrichissement thumbnail
    if body.type == "thumbnail":
        prompt_final = (
            f"YouTube thumbnail, highly expressive face in foreground, "
            f"vivid saturated colors, high contrast. {prompt_final}. 16:9 format."
        )

    dimensions = FORMAT_DIMS.get(body.format, "1024x1024")

    job = Job(
        user_id=u.id, client_id=body.client_id, project_id=body.project_id,
        task_id=body.task_id, type=body.type, status="pending",
        prompt=body.subject, prompt_final=prompt_final,
        user_text=[t.model_dump() for t in body.user_texts],
        slides_count=body.slides_count, format=body.format,
        credits_used=credits_needed,
    )
    db.add(job)
    u.credits -= credits_needed
    await db.commit()
    await db.refresh(job)

    # Marquer la tâche éditoriale en cours
    if body.task_id:
        r = await db.execute(select(EditorialTask).where(EditorialTask.id == body.task_id))
        task = r.scalar_one_or_none()
        if task:
            task.status = "in_progress"
            task.job_id = job.id
            await db.commit()

    # Déclencher n8n (fire-and-forget)
    backend_url = os.getenv("FRONTEND_URL", "http://localhost:8000").replace("5173", "8000")
    n8n_payload = {
        "job_id":       str(job.id),
        "prompt":       prompt_final,
        "type":         body.type,
        "dimensions":   dimensions,
        "slides_count": body.slides_count,
        "user_texts":   [t.model_dump() for t in body.user_texts],
        "logo_url":     client_logo,
        "callback_url": f"{backend_url}/api/jobs/callback",
        "secret":       os.getenv("N8N_CALLBACK_SECRET"),
    }
    try:
        async with httpx.AsyncClient(timeout=5.0) as hc:
            await hc.post(os.getenv("N8N_WEBHOOK_URL"), json=n8n_payload)
    except Exception:
        pass

    return {
        "job_id": str(job.id), "status": "pending",
        "credits_used": credits_needed, "credits_remaining": u.credits
    }

@router.post("/callback")
async def job_callback(body: N8NCallback, db: AsyncSession = Depends(get_db)):
    if body.secret != os.getenv("N8N_CALLBACK_SECRET"):
        raise HTTPException(403, "Secret invalide")
    r = await db.execute(select(Job).where(Job.id == body.job_id))
    job = r.scalar_one_or_none()
    if not job: raise HTTPException(404, "Job introuvable")

    job.status      = body.status
    job.result_urls = body.result_urls
    job.error_msg   = body.error_msg
    job.completed_at = datetime.utcnow()

    if body.status == "error":
        r2 = await db.execute(select(User).where(User.id == job.user_id))
        user = r2.scalar_one_or_none()
        if user: user.credits += job.credits_used

    # Marquer la tâche comme done si génération réussie
    if body.status == "done" and job.task_id:
        r3 = await db.execute(select(EditorialTask).where(EditorialTask.id == job.task_id))
        task = r3.scalar_one_or_none()
        if task: task.status = "done"

    await db.commit()
    return {"ok": True}

@router.post("/duplicate", status_code=202)
async def duplicate_job(body: DuplicateBody, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Job).where(Job.id == body.job_id, Job.user_id == u.id))
    original = r.scalar_one_or_none()
    if not original: raise HTTPException(404, "Job introuvable")

    credits_needed = original.credits_used
    if u.credits < credits_needed:
        raise HTTPException(402, "Crédits insuffisants")

    new_subject = body.new_subject or original.prompt
    new_prompt  = original.prompt_final or original.prompt
    if body.new_subject and original.prompt_final:
        new_prompt = original.prompt_final.replace(original.prompt, body.new_subject)

    job = Job(
        user_id=u.id, client_id=original.client_id, project_id=original.project_id,
        type=original.type, status="pending",
        prompt=new_subject, prompt_final=new_prompt,
        user_text=original.user_text, slides_count=original.slides_count,
        format=original.format, credits_used=credits_needed,
        is_duplicate=True, parent_job_id=original.id,
    )
    db.add(job)
    u.credits -= credits_needed
    await db.commit()
    await db.refresh(job)

    backend_url = os.getenv("FRONTEND_URL", "http://localhost:8000").replace("5173", "8000")
    try:
        async with httpx.AsyncClient(timeout=5.0) as hc:
            await hc.post(os.getenv("N8N_WEBHOOK_URL"), json={
                "job_id": str(job.id), "prompt": new_prompt,
                "type": job.type, "dimensions": FORMAT_DIMS.get(job.format, "1024x1024"),
                "slides_count": job.slides_count, "user_texts": job.user_text,
                "callback_url": f"{backend_url}/api/jobs/callback",
                "secret": os.getenv("N8N_CALLBACK_SECRET"),
            })
    except Exception:
        pass

    return {"job_id": str(job.id), "status": "pending", "credits_remaining": u.credits}

@router.patch("/{job_id}/annotation")
async def update_annotation(job_id: str, annotation: str,
                            db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Job).where(Job.id == job_id, Job.user_id == u.id))
    job = r.scalar_one_or_none()
    if not job: raise HTTPException(404, "Job introuvable")
    job.annotation = annotation
    await db.commit()
    return {"annotation": job.annotation}

@router.get("/")
async def list_jobs(client_id: Optional[str] = None, project_id: Optional[str] = None,
                    db=Depends(get_db), u=Depends(get_current_user)):
    q = select(Job).where(Job.user_id == u.id)
    if client_id:   q = q.where(Job.client_id == client_id)
    if project_id:  q = q.where(Job.project_id == project_id)
    q = q.order_by(Job.created_at.desc()).limit(100)
    r = await db.execute(q)
    return [{"id": str(j.id), "type": j.type, "status": j.status,
             "prompt": j.prompt[:80], "result_urls": j.result_urls,
             "credits_used": j.credits_used, "annotation": j.annotation,
             "client_id": str(j.client_id) if j.client_id else None,
             "project_id": str(j.project_id) if j.project_id else None,
             "format": j.format, "created_at": j.created_at.isoformat()}
            for j in r.scalars().all()]

@router.get("/{job_id}")
async def get_job(job_id: str, db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(Job).where(Job.id == job_id, Job.user_id == u.id))
    j = r.scalar_one_or_none()
    if not j: raise HTTPException(404, "Job introuvable")
    return {"id": str(j.id), "status": j.status, "type": j.type,
            "prompt": j.prompt, "prompt_final": j.prompt_final,
            "result_urls": j.result_urls, "error_msg": j.error_msg,
            "user_text": j.user_text, "slides_count": j.slides_count,
            "format": j.format, "annotation": j.annotation,
            "client_id": str(j.client_id) if j.client_id else None,
            "project_id": str(j.project_id) if j.project_id else None}
```

---

## MODULE 16 — Nom de fichier intelligent

### Logique de construction

```
[NomClient]_[NomProjet]_[Type]_[Format]_v[N].ext

Exemples :
RadioTopFM_ConcertGospel_Story_9x16_v1.jpg
CafePremium_ThésBio_Carousel_1x1_v3.jpg
RadioTopFM_InterviewPetitPays_Thumbnail_16x9_v1.jpg
```

### Utilitaire frontend — src/utils/filename.js

```javascript
export function buildFilename({ clientName, projectName, type, format, index = 1, ext = 'jpg' }) {
  const clean = (str) => str
    ? str.replace(/[^a-zA-Z0-9\u00C0-\u024F]/g, '').substring(0, 20)
    : 'NoName'

  const formatClean = (format || '1:1').replace(':', 'x')
  const parts = [
    clean(clientName),
    clean(projectName),
    type || 'visual',
    formatClean,
    `v${index}`
  ]
  return `${parts.join('_')}.${ext}`
}
```

### Usage dans ImageCard

```javascript
import { buildFilename } from '../utils/filename'

// Dans le composant :
const filename = buildFilename({
  clientName: job.client_name,
  projectName: job.project_name,
  type: job.type,
  format: job.format,
  index: slideIndex + 1
})

// Dans le lien de téléchargement :
<a href={urls[current]} download={filename}>Télécharger</a>
```

---

## SECTION E — Calendrier éditorial

## MODULE 21 — Import calendrier éditorial

### Fonctionnalités
- Upload Word (.docx), PDF (.pdf), ou Excel (.xlsx)
- Gemini lit et extrait les tâches structurées
- Résultat affiché sous forme de liste validable ligne par ligne
- L'utilisateur coche les tâches correctes, corrige les autres
- Import définitif en base après validation

### Route backend — app/routers/editorial.py

```python
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from pydantic import BaseModel
from typing import List, Optional
from datetime import date, datetime, timedelta
import google.generativeai as genai
import docx, openpyxl, fitz, os, json, base64
from app.database import get_db
from app.models.models import EditorialTask, Client, Project
from app.services.auth_service import get_current_user

router = APIRouter()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

PARSE_PROMPT = """
Tu es un assistant qui extrait des tâches de production visuelle depuis un document de planning éditorial.

Document fourni :
{content}

Extrais toutes les tâches et retourne UNIQUEMENT un JSON valide, sans markdown, sans explication.
Format exact :
[
  {{
    "title": "nom court de la tâche",
    "client_name": "nom du client",
    "brief": "description détaillée du visuel à produire",
    "caption": "légende pour les réseaux sociaux si mentionnée",
    "visual_type": "flyer|story|carousel|thumbnail|post",
    "format": "1:1|9:16|16:9|4:5",
    "due_date": "YYYY-MM-DD",
    "priority": "urgent|normal|low"
  }}
]

Si une information est absente, utilise null. Dates au format YYYY-MM-DD.
visual_type doit être l'un des 5 types listés. format doit être l'un des 4 formats listés.
"""

def extract_text_from_docx(content: bytes) -> str:
    import io
    doc = docx.Document(io.BytesIO(content))
    return "\n".join([p.text for p in doc.paragraphs if p.text.strip()])

def extract_text_from_pdf(content: bytes) -> str:
    import io
    doc = fitz.open(stream=content, filetype="pdf")
    return "\n".join([page.get_text() for page in doc])

def extract_text_from_xlsx(content: bytes) -> str:
    import io
    wb = openpyxl.load_workbook(io.BytesIO(content), data_only=True)
    lines = []
    for sheet in wb.worksheets:
        for row in sheet.iter_rows(values_only=True):
            row_text = " | ".join([str(c) for c in row if c is not None])
            if row_text.strip():
                lines.append(row_text)
    return "\n".join(lines)

@router.post("/import/parse")
async def parse_editorial_file(
    file: UploadFile = File(...),
    u=Depends(get_current_user)
):
    """Lit le fichier et retourne les tâches extraites pour validation."""
    content = await file.read()
    filename = file.filename.lower()

    if filename.endswith(".docx"):
        text = extract_text_from_docx(content)
    elif filename.endswith(".pdf"):
        text = extract_text_from_pdf(content)
    elif filename.endswith((".xlsx", ".xls")):
        text = extract_text_from_xlsx(content)
    else:
        raise HTTPException(400, "Format non supporté. Utilisez .docx, .pdf ou .xlsx")

    if len(text.strip()) < 50:
        raise HTTPException(400, "Document vide ou illisible")

    model = genai.GenerativeModel("gemini-2.0-flash-exp")
    response = model.generate_content(PARSE_PROMPT.format(content=text[:8000]))

    try:
        raw = response.text.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        tasks = json.loads(raw.strip())
    except Exception:
        raise HTTPException(500, "Erreur d'interprétation du document. Essayez avec un fichier mieux structuré.")

    return {"tasks": tasks, "count": len(tasks)}

class TaskImportItem(BaseModel):
    title: str
    client_name: Optional[str] = None
    brief: Optional[str] = None
    caption: Optional[str] = None
    visual_type: Optional[str] = "post"
    format: Optional[str] = "1:1"
    due_date: str
    priority: Optional[str] = "normal"

class ImportConfirmBody(BaseModel):
    tasks: List[TaskImportItem]

@router.post("/import/confirm", status_code=201)
async def confirm_import(body: ImportConfirmBody,
                         db: AsyncSession = Depends(get_db),
                         u=Depends(get_current_user)):
    """Importe définitivement les tâches validées."""
    created = []
    for t in body.tasks:
        # Chercher le client par nom
        client_id = None
        if t.client_name:
            r = await db.execute(
                select(Client).where(
                    Client.user_id == u.id,
                    Client.name.ilike(f"%{t.client_name}%")
                )
            )
            client = r.scalar_one_or_none()
            if client: client_id = client.id

        try:
            due = date.fromisoformat(t.due_date)
        except Exception:
            due = date.today()

        task = EditorialTask(
            user_id=u.id, client_id=client_id,
            title=t.title, brief=t.brief, caption=t.caption,
            visual_type=t.visual_type or "post",
            format=t.format or "1:1",
            due_date=due,
            priority=t.priority or "normal",
            status="todo", source="import"
        )
        db.add(task)
        created.append(t.title)

    await db.commit()
    return {"imported": len(created), "titles": created}

@router.get("/tasks")
async def list_tasks(
    status: Optional[str] = None,
    client_id: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db=Depends(get_db), u=Depends(get_current_user)
):
    q = select(EditorialTask).where(EditorialTask.user_id == u.id)
    if status:    q = q.where(EditorialTask.status == status)
    if client_id: q = q.where(EditorialTask.client_id == client_id)
    if date_from: q = q.where(EditorialTask.due_date >= date.fromisoformat(date_from))
    if date_to:   q = q.where(EditorialTask.due_date <= date.fromisoformat(date_to))
    q = q.order_by(EditorialTask.due_date.asc())
    r = await db.execute(q)
    tasks = r.scalars().all()

    # Marquer les tâches en retard
    today = date.today()
    for task in tasks:
        if task.status == "todo" and task.due_date < today:
            task.status = "late"
    await db.commit()

    return [{"id": str(t.id), "title": t.title, "brief": t.brief,
             "caption": t.caption, "visual_type": t.visual_type,
             "format": t.format, "due_date": t.due_date.isoformat(),
             "priority": t.priority, "status": t.status,
             "client_id": str(t.client_id) if t.client_id else None,
             "job_id": str(t.job_id) if t.job_id else None}
            for t in tasks]

@router.get("/tasks/today")
async def tasks_today(db=Depends(get_db), u=Depends(get_current_user)):
    today = date.today()
    r = await db.execute(
        select(EditorialTask).where(
            EditorialTask.user_id == u.id,
            EditorialTask.due_date == today
        ).order_by(EditorialTask.priority.desc())
    )
    tasks = r.scalars().all()
    urgent = [t for t in tasks if t.priority == "urgent" and t.status != "done"]
    normal = [t for t in tasks if t.priority != "urgent" and t.status != "done"]
    done   = [t for t in tasks if t.status == "done"]
    late_r = await db.execute(
        select(EditorialTask).where(
            EditorialTask.user_id == u.id,
            EditorialTask.due_date < today,
            EditorialTask.status.in_(["todo", "late"])
        )
    )
    late = late_r.scalars().all()
    return {
        "today": {"urgent": len(urgent), "normal": len(normal), "done": len(done)},
        "late_count": len(late),
        "tasks_urgent": [_serialize_task(t) for t in urgent],
        "tasks_normal": [_serialize_task(t) for t in normal],
        "tasks_late":   [_serialize_task(t) for t in late[:5]],
    }

def _serialize_task(t):
    return {"id": str(t.id), "title": t.title, "brief": t.brief,
            "visual_type": t.visual_type, "format": t.format,
            "due_date": t.due_date.isoformat(), "priority": t.priority,
            "status": t.status, "client_id": str(t.client_id) if t.client_id else None}

@router.patch("/tasks/{task_id}")
async def update_task(task_id: str, status: Optional[str] = None,
                      title: Optional[str] = None, brief: Optional[str] = None,
                      db=Depends(get_db), u=Depends(get_current_user)):
    r = await db.execute(select(EditorialTask).where(
        EditorialTask.id == task_id, EditorialTask.user_id == u.id
    ))
    task = r.scalar_one_or_none()
    if not task: raise HTTPException(404, "Tâche introuvable")
    if status: task.status = status
    if title:  task.title  = title
    if brief:  task.brief  = brief
    await db.commit()
    return _serialize_task(task)

@router.post("/tasks", status_code=201)
async def create_task_manual(
    title: str, due_date: str, visual_type: str = "post", format: str = "1:1",
    brief: Optional[str] = None, caption: Optional[str] = None,
    client_id: Optional[str] = None, project_id: Optional[str] = None,
    priority: str = "normal",
    db=Depends(get_db), u=Depends(get_current_user)
):
    task = EditorialTask(
        user_id=u.id, client_id=client_id, project_id=project_id,
        title=title, brief=brief, caption=caption,
        visual_type=visual_type, format=format,
        due_date=date.fromisoformat(due_date),
        priority=priority, status="todo", source="manual"
    )
    db.add(task)
    await db.commit()
    await db.refresh(task)
    return _serialize_task(task)
```

---

## SECTION F — Frontend complet

## MODULE 25 — Layout & Navigation 5 sections

### frontend/src/App.jsx

```jsx
import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store'
import Layout        from './components/Layout'
import LoginPage     from './pages/LoginPage'
import TodayPage     from './pages/TodayPage'
import GeneratePage  from './pages/GeneratePage'
import ClientsPage   from './pages/ClientsPage'
import ProjectsPage  from './pages/ProjectsPage'
import CalendarPage  from './pages/CalendarPage'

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
          <Route index             element={<TodayPage />} />
          <Route path="generate"  element={<GeneratePage />} />
          <Route path="clients"   element={<ClientsPage />} />
          <Route path="projects"  element={<ProjectsPage />} />
          <Route path="calendar"  element={<CalendarPage />} />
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
  { to: '/',          label: "Aujourd'hui", badge: true  },
  { to: '/generate',  label: 'Générer',     badge: false },
  { to: '/clients',   label: 'Clients',     badge: false },
  { to: '/projects',  label: 'Projets',     badge: false },
  { to: '/calendar',  label: 'Calendrier',  badge: false },
]

export default function Layout() {
  const { user, logout, todayCount } = useStore()
  const navigate = useNavigate()

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col py-5 shrink-0">
        <div className="px-5 pb-5 border-b border-gray-100 mb-3">
          <p className="font-semibold text-teal-800 text-base">StyleFlow AI</p>
          <p className="text-xs text-gray-400 mt-0.5">v3.0</p>
        </div>

        <nav className="flex-1">
          {NAV.map(({ to, label, badge }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) =>
                `flex items-center justify-between px-5 py-2.5 text-sm border-l-2 transition-colors
                 ${isActive
                   ? 'text-teal-800 font-medium bg-teal-50 border-teal-500'
                   : 'text-gray-500 border-transparent hover:bg-gray-50'}`
              }>
              {label}
              {badge && todayCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {todayCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mx-4 mb-3 p-3 bg-gray-50 rounded-xl">
          <p className="text-xs text-gray-400 mb-1.5">Crédits restants</p>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-1.5">
            <div className="h-full bg-teal-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, ((user?.credits || 0) / 500) * 100)}%` }} />
          </div>
          <p className="text-sm font-semibold text-teal-800">{user?.credits ?? '...'} crédits</p>
        </div>

        <div className="px-5 border-t border-gray-100 pt-3">
          <p className="text-xs text-gray-500 mb-1">{user?.name}</p>
          <button onClick={() => { logout(); navigate('/login') }}
            className="text-xs text-gray-400 hover:text-gray-600">Déconnexion</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-7"><Outlet /></main>
    </div>
  )
}
```

---

## MODULE 26 — Page Aujourd'hui

### Fonctionnalités
- Bannière rouge si tâches en retard
- Liste tâches urgentes du jour en haut
- Liste tâches normales du jour
- Bouton "Générer maintenant" → GeneratePage pré-remplie
- Métriques rapides : crédits, visuels ce mois, tâches restantes

### frontend/src/pages/TodayPage.jsx

```jsx
import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import { useStore }            from '../store'
import { editorialAPI, clientsAPI } from '../services/api'

const PRIORITY_COLOR = {
  urgent: 'border-l-4 border-red-500 bg-red-50',
  normal: 'border-l-4 border-amber-400 bg-amber-50',
  low:    'border-l-4 border-gray-200 bg-white',
}

const STATUS_BADGE = {
  done:        'bg-teal-100 text-teal-700',
  in_progress: 'bg-blue-100 text-blue-700',
  late:        'bg-red-100 text-red-700',
  todo:        'bg-gray-100 text-gray-600',
}

export default function TodayPage() {
  const { user, setTodayCount } = useStore()
  const navigate = useNavigate()
  const [data, setData]       = useState(null)
  const [clients, setClients] = useState([])

  useEffect(() => {
    editorialAPI.today().then(r => {
      setData(r.data)
      const count = r.data.today.urgent + r.data.today.normal
      setTodayCount(count)
    })
    clientsAPI.list().then(r => setClients(r.data))
  }, [])

  const getClientName = (clientId) =>
    clients.find(c => c.id === clientId)?.name || 'Client inconnu'

  const handleGenerate = (task) => {
    navigate('/generate', {
      state: {
        prefill: {
          task_id:     task.id,
          client_id:   task.client_id,
          type:        task.visual_type,
          format:      task.format,
          subject:     task.brief || task.title,
        }
      }
    })
  }

  if (!data) return <div className="text-gray-400 text-sm">Chargement...</div>

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Bannière retard */}
      {data.late_count > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-3 flex items-center gap-3">
          <span className="text-red-500 text-lg">⚠️</span>
          <div>
            <p className="text-sm font-medium text-red-700">
              {data.late_count} tâche{data.late_count > 1 ? 's' : ''} en retard
            </p>
            <p className="text-xs text-red-500">Ces tâches auraient dû être livrées avant aujourd'hui.</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Bonjour, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="flex gap-3">
          <div className="text-center bg-white border border-gray-200 rounded-xl px-4 py-2">
            <p className="text-xs text-gray-400">Aujourd'hui</p>
            <p className="text-xl font-semibold text-teal-700">
              {data.today.urgent + data.today.normal}
            </p>
          </div>
          <div className="text-center bg-white border border-gray-200 rounded-xl px-4 py-2">
            <p className="text-xs text-gray-400">Crédits</p>
            <p className="text-xl font-semibold text-gray-800">{user?.credits}</p>
          </div>
        </div>
      </div>

      {/* Tâches urgentes */}
      {data.tasks_urgent.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-red-600 uppercase tracking-wide">
            🔴 Urgent — {data.tasks_urgent.length} tâche{data.tasks_urgent.length > 1 ? 's' : ''}
          </p>
          {data.tasks_urgent.map(task => (
            <TaskCard key={task.id} task={task}
              clientName={getClientName(task.client_id)}
              onGenerate={() => handleGenerate(task)} />
          ))}
        </div>
      )}

      {/* Tâches normales */}
      {data.tasks_normal.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide">
            🟠 À faire — {data.tasks_normal.length} tâche{data.tasks_normal.length > 1 ? 's' : ''}
          </p>
          {data.tasks_normal.map(task => (
            <TaskCard key={task.id} task={task}
              clientName={getClientName(task.client_id)}
              onGenerate={() => handleGenerate(task)} />
          ))}
        </div>
      )}

      {/* Tâches en retard */}
      {data.tasks_late.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            En retard
          </p>
          {data.tasks_late.map(task => (
            <TaskCard key={task.id} task={task}
              clientName={getClientName(task.client_id)}
              onGenerate={() => handleGenerate(task)} />
          ))}
        </div>
      )}

      {/* Tout à jour */}
      {data.today.urgent === 0 && data.today.normal === 0 && data.late_count === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">✅</p>
          <p className="font-medium text-gray-600">Tout est à jour !</p>
          <p className="text-sm mt-1">Aucune tâche pour aujourd'hui.</p>
          <button onClick={() => navigate('/generate')}
            className="mt-4 bg-teal-600 text-white px-5 py-2.5 rounded-xl text-sm hover:bg-teal-700">
            Générer un visuel libre
          </button>
        </div>
      )}
    </div>
  )
}

function TaskCard({ task, clientName, onGenerate }) {
  const FORMAT_LABEL = { '1:1': 'Carré', '9:16': 'Story', '16:9': 'Thumbnail', '4:5': 'Portrait' }

  return (
    <div className={`rounded-xl p-4 flex items-center gap-4 ${
      task.priority === 'urgent' ? 'border-l-4 border-red-500 bg-red-50' :
      task.priority === 'normal' ? 'border-l-4 border-amber-400 bg-amber-50' :
      'border-l-4 border-gray-200 bg-white'
    }`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="font-medium text-gray-900 text-sm truncate">{task.title}</p>
          <span className="text-xs text-gray-400 shrink-0">
            {task.visual_type} · {FORMAT_LABEL[task.format] || task.format}
          </span>
        </div>
        {task.brief && (
          <p className="text-xs text-gray-500 truncate">{task.brief}</p>
        )}
        <p className="text-xs text-teal-700 font-medium mt-0.5">{clientName}</p>
      </div>
      {task.status !== 'done' && (
        <button onClick={onGenerate}
          className="shrink-0 bg-teal-600 text-white text-xs px-3 py-2 rounded-lg hover:bg-teal-700 whitespace-nowrap">
          → Générer
        </button>
      )}
      {task.status === 'done' && (
        <span className="shrink-0 text-xs bg-teal-100 text-teal-700 px-3 py-1.5 rounded-lg">
          ✓ Livré
        </span>
      )}
    </div>
  )
}
```

---

## MODULE 27 — Page Générer

### Fonctionnalités
- Reçoit un état pré-rempli depuis TodayPage (via `location.state`)
- Affiche l'aperçu du style actif (couleurs + logo + prompt Mère)
- Assemble le prompt final via le Prompt Builder
- Sélection client → projet → type → format → sujet → textes
- Compteur de mots (limite 5000 caractères)
- TextLayerEditor
- Polling résultat toutes les 3s

### frontend/src/pages/GeneratePage.jsx

```jsx
import { useState, useEffect }          from 'react'
import { useLocation }                   from 'react-router-dom'
import { useStore }                      from '../store'
import { jobsAPI, clientsAPI, projectsAPI, promptRulesAPI } from '../services/api'
import { useJobPoller }                  from '../hooks/useJobPoller'
import TextLayerEditor                   from '../components/TextLayerEditor'
import ImageCard                         from '../components/ImageCard'
import SlideCounter                      from '../components/SlideCounter'
import StylePreview                      from '../components/StylePreview'

const TYPES   = ['single', 'story', 'carousel', 'thumbnail', 'flyer']
const FORMATS = ['1:1', '9:16', '16:9', '4:5']
const CREDITS = { single: 1, flyer: 1, story: 1, thumbnail: 2, carousel: 8 }

export default function GeneratePage() {
  const { user, updateCredits } = useStore()
  const location = useLocation()
  const prefill  = location.state?.prefill || {}

  const [clients,     setClients]     = useState([])
  const [projects,    setProjects]    = useState([])
  const [clientId,    setClientId]    = useState(prefill.client_id || '')
  const [projectId,   setProjectId]   = useState(prefill.project_id || '')
  const [taskId,      setTaskId]      = useState(prefill.task_id || null)
  const [type,        setType]        = useState(prefill.type || 'single')
  const [format,      setFormat]      = useState(prefill.format || '1:1')
  const [slidesCount, setSlidesCount] = useState(8)
  const [subject,     setSubject]     = useState(prefill.subject || '')
  const [promptFinal, setPromptFinal] = useState('')
  const [userTexts,   setUserTexts]   = useState([])
  const [loading,     setLoading]     = useState(false)
  const [assembling,  setAssembling]  = useState(false)
  const [error,       setError]       = useState('')
  const [jobId,       setJobId]       = useState(null)
  const [activeClient, setActiveClient] = useState(null)

  const job = useJobPoller(jobId)

  useEffect(() => { clientsAPI.list().then(r => setClients(r.data)) }, [])

  useEffect(() => {
    if (type === 'thumbnail') setFormat('16:9')
  }, [type])

  useEffect(() => {
    if (clientId) {
      projectsAPI.listByClient(clientId).then(r => setProjects(r.data))
      const c = clients.find(c => c.id === clientId)
      setActiveClient(c || null)
    } else {
      setProjects([])
      setActiveClient(null)
    }
  }, [clientId, clients])

  // Assembler le prompt final quand sujet ou client change
  useEffect(() => {
    if (!subject.trim()) return
    const timer = setTimeout(async () => {
      setAssembling(true)
      try {
        const { data } = await promptRulesAPI.assemble({
          client_id:   clientId || null,
          visual_type: type,
          subject:     subject.trim(),
          prompt_mere: activeClient?.prompt_mere || null,
        })
        setPromptFinal(data.prompt_final)
      } catch { setPromptFinal(subject) }
      finally { setAssembling(false) }
    }, 800)
    return () => clearTimeout(timer)
  }, [subject, clientId, type, activeClient])

  const creditsNeeded = type === 'carousel' ? slidesCount : (CREDITS[type] || 1)
  const canGenerate   = user?.credits >= creditsNeeded && subject.trim() && !loading

  const handleGenerate = async () => {
    setLoading(true)
    setError('')
    setJobId(null)
    try {
      const { data } = await jobsAPI.create({
        client_id:    clientId || null,
        project_id:   projectId || null,
        task_id:      taskId,
        type,
        subject:      subject.trim(),
        prompt_final: promptFinal || subject.trim(),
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

  const wordCount = subject.trim() ? subject.trim().split(/\s+/).length : 0

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <h1 className="text-2xl font-semibold text-gray-900">
        {taskId ? '✨ Générer depuis le brief' : '✨ Générer un visuel'}
      </h1>

      {/* Sélection client */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
        <label className="block text-sm font-medium text-gray-700">Client</label>
        <select value={clientId} onChange={e => setClientId(e.target.value)}
          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm">
          <option value="">Aucun client — style libre</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>

        {projects.length > 0 && (
          <>
            <label className="block text-sm font-medium text-gray-700">Projet</label>
            <select value={projectId} onChange={e => setProjectId(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm">
              <option value="">Sans projet</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </>
        )}
      </div>

      {/* Aperçu style actif */}
      {activeClient && <StylePreview client={activeClient} />}

      {/* Type */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
        <label className="block text-sm font-medium text-gray-700">Type de visuel</label>
        <div className="grid grid-cols-5 gap-2">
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

      {/* Format */}
      {type !== 'thumbnail' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-3">
          <label className="block text-sm font-medium text-gray-700">Format</label>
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

      {/* Slides carousel */}
      {type === 'carousel' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <SlideCounter value={slidesCount} onChange={setSlidesCount} />
        </div>
      )}

      {/* Sujet */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2">
        <label className="block text-sm font-medium text-gray-700">Décrivez votre visuel</label>
        <textarea
          value={subject}
          onChange={e => setSubject(e.target.value)}
          maxLength={5000} rows={4}
          placeholder="Ex: Concert Gospel le 15 avril, portes ouvertes à 18h, ambiance festive..."
          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm resize-none"
        />
        <p className="text-xs text-gray-400 text-right">{subject.length}/5000 — ~{wordCount} mots</p>

        {/* Prompt final assemblé */}
        {promptFinal && promptFinal !== subject && (
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs font-medium text-gray-500 mb-1">
              Style actif assemblé {assembling ? '(mise à jour...)' : ''}
            </p>
            <textarea
              value={promptFinal}
              onChange={e => setPromptFinal(e.target.value)}
              rows={3}
              className="w-full text-xs text-gray-600 bg-transparent resize-none border-0 outline-none"
            />
          </div>
        )}
      </div>

      {/* Textes sur l'image */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 space-y-2">
        <label className="block text-sm font-medium text-gray-700">Textes sur l'image (optionnel)</label>
        <TextLayerEditor layers={userTexts} onChange={setUserTexts} />
      </div>

      {/* Erreur */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Bouton */}
      <button onClick={handleGenerate} disabled={!canGenerate}
        className={`w-full py-3.5 rounded-xl font-medium transition-colors flex items-center justify-center gap-2
          ${canGenerate
            ? 'bg-teal-600 text-white hover:bg-teal-700'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
        {loading ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Génération en cours...
          </>
        ) : (
          `Générer — ${creditsNeeded} crédit${creditsNeeded > 1 ? 's' : ''}`
        )}
      </button>

      {/* Résultat */}
      {job?.status === 'done' && job.result_urls?.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-teal-700">✓ Visuel généré</p>
          <ImageCard urls={job.result_urls} type={type} format={format}
            clientName={activeClient?.name}
            projectName={projects.find(p => p.id === projectId)?.name} />
        </div>
      )}
    </div>
  )
}
```

### frontend/src/components/StylePreview.jsx

```jsx
export default function StylePreview({ client }) {
  if (!client) return null
  const colors = [client.color_primary, client.color_secondary, client.color_accent].filter(Boolean)

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <p className="text-xs font-medium text-gray-500 mb-3">Style actif — {client.name}</p>
      <div className="flex items-center gap-4">
        {client.logo_url && (
          <img src={client.logo_url} alt={client.name}
            className="w-10 h-10 rounded-lg object-contain bg-gray-50 border border-gray-100" />
        )}
        <div className="flex gap-2">
          {colors.map((color, i) => (
            <div key={i} className="w-6 h-6 rounded-full border border-gray-200"
              style={{ backgroundColor: color }} title={color} />
          ))}
        </div>
        {client.font_primary && (
          <span className="text-xs text-gray-400">{client.font_primary}</span>
        )}
      </div>
      {client.prompt_mere && (
        <p className="text-xs text-gray-400 mt-2 line-clamp-2 italic">
          "{client.prompt_mere.substring(0, 120)}..."
        </p>
      )}
    </div>
  )
}
```

---

## MODULE 15 — Galerie + téléchargement ZIP

### frontend/src/pages/ProjectsPage.jsx

```jsx
import { useState, useEffect } from 'react'
import JSZip     from 'jszip'
import { saveAs } from 'file-saver'
import { jobsAPI, clientsAPI, projectsAPI } from '../services/api'
import { buildFilename } from '../utils/filename'

export default function ProjectsPage() {
  const [clients,    setClients]    = useState([])
  const [projects,   setProjects]   = useState([])
  const [jobs,       setJobs]       = useState([])
  const [filterClient,  setFilterClient]  = useState('')
  const [filterProject, setFilterProject] = useState('')
  const [selected,   setSelected]   = useState([])
  const [zipping,    setZipping]    = useState(false)
  const [editAnnotation, setEditAnnotation] = useState(null)

  useEffect(() => {
    clientsAPI.list().then(r => setClients(r.data))
    jobsAPI.list().then(r => setJobs(r.data.filter(j => j.status === 'done')))
  }, [])

  useEffect(() => {
    if (filterClient) {
      projectsAPI.listByClient(filterClient).then(r => setProjects(r.data))
    } else {
      setProjects([])
    }
  }, [filterClient])

  const filtered = jobs.filter(j => {
    if (filterClient  && j.client_id  !== filterClient)  return false
    if (filterProject && j.project_id !== filterProject) return false
    return true
  })

  const getClientName = (id) => clients.find(c => c.id === id)?.name || ''
  const getProjectName = (id) => projects.find(p => p.id === id)?.name || ''

  const toggleSelect = (jobId) => {
    setSelected(s => s.includes(jobId) ? s.filter(id => id !== jobId) : [...s, jobId])
  }

  const downloadZIP = async (jobsToZip) => {
    setZipping(true)
    const zip = new JSZip()
    for (const job of jobsToZip) {
      for (let i = 0; i < job.result_urls.length; i++) {
        try {
          const resp = await fetch(job.result_urls[i])
          const blob = await resp.blob()
          const filename = buildFilename({
            clientName:  getClientName(job.client_id),
            projectName: getProjectName(job.project_id),
            type:        job.type,
            format:      job.format,
            index:       i + 1,
          })
          zip.file(filename, blob)
        } catch {}
      }
    }
    const content = await zip.generateAsync({ type: 'blob' })
    const zipName = filterProject
      ? `${getProjectName(filterProject)}.zip`
      : filterClient
        ? `${getClientName(filterClient)}.zip`
        : 'StyleFlow_Export.zip'
    saveAs(content, zipName)
    setZipping(false)
  }

  const saveAnnotation = async (jobId, text) => {
    await jobsAPI.annotate(jobId, text)
    setJobs(js => js.map(j => j.id === jobId ? { ...j, annotation: text } : j))
    setEditAnnotation(null)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">📁 Projets & Galerie</h1>
        <div className="flex gap-2">
          {selected.length > 0 && (
            <button
              onClick={() => downloadZIP(jobs.filter(j => selected.includes(j.id)))}
              disabled={zipping}
              className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-teal-700">
              {zipping ? 'ZIP en cours...' : `ZIP (${selected.length} sélectionnés)`}
            </button>
          )}
          {filtered.length > 0 && (
            <button onClick={() => downloadZIP(filtered)} disabled={zipping}
              className="border border-teal-600 text-teal-600 px-4 py-2 rounded-xl text-sm hover:bg-teal-50">
              {zipping ? '...' : 'ZIP tout'}
            </button>
          )}
        </div>
      </div>

      {/* Filtres */}
      <div className="flex gap-3">
        <select value={filterClient} onChange={e => { setFilterClient(e.target.value); setFilterProject('') }}
          className="border border-gray-300 rounded-xl px-3 py-2 text-sm">
          <option value="">Tous les clients</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {projects.length > 0 && (
          <select value={filterProject} onChange={e => setFilterProject(e.target.value)}
            className="border border-gray-300 rounded-xl px-3 py-2 text-sm">
            <option value="">Tous les projets</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
      </div>

      {/* Grille */}
      <div className="grid grid-cols-3 gap-4">
        {filtered.map(job => (
          <div key={job.id}
            className={`bg-white border-2 rounded-2xl overflow-hidden cursor-pointer transition-all
              ${selected.includes(job.id) ? 'border-teal-500' : 'border-gray-200 hover:border-gray-300'}`}
            onClick={() => toggleSelect(job.id)}>

            <div className="relative">
              <img src={job.result_urls?.[0]} alt={job.prompt}
                className="w-full aspect-square object-cover" />
              {selected.includes(job.id) && (
                <div className="absolute top-2 right-2 w-6 h-6 bg-teal-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
              {job.result_urls?.length > 1 && (
                <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
                  {job.result_urls.length} slides
                </div>
              )}
            </div>

            <div className="p-3 space-y-1">
              <p className="text-xs font-medium text-gray-800 truncate">{job.prompt}</p>
              <p className="text-xs text-gray-400">
                {getClientName(job.client_id)} · {job.type} · {job.format}
              </p>

              {/* Annotation */}
              {editAnnotation === job.id ? (
                <div onClick={e => e.stopPropagation()}>
                  <input type="text" defaultValue={job.annotation || ''}
                    placeholder="Ajouter une note..."
                    className="w-full text-xs border rounded-lg px-2 py-1 mt-1"
                    onBlur={e => saveAnnotation(job.id, e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && saveAnnotation(job.id, e.target.value)}
                    autoFocus />
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic cursor-pointer hover:text-teal-600"
                  onClick={e => { e.stopPropagation(); setEditAnnotation(job.id) }}>
                  {job.annotation || '+ Ajouter une note'}
                </p>
              )}

              <div className="flex gap-1 pt-1" onClick={e => e.stopPropagation()}>
                <a href={job.result_urls?.[0]}
                  download={buildFilename({
                    clientName: getClientName(job.client_id),
                    projectName: getProjectName(job.project_id),
                    type: job.type, format: job.format
                  })}
                  className="flex-1 text-center text-xs bg-teal-50 text-teal-700 py-1.5 rounded-lg hover:bg-teal-100">
                  Télécharger
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🖼️</p>
          <p>Aucune création trouvée.</p>
          <p className="text-sm">Générez votre premier visuel pour le voir ici.</p>
        </div>
      )}
    </div>
  )
}
```

---

## MODULE 30 — Page Calendrier

### frontend/src/pages/CalendarPage.jsx

```jsx
import { useState, useEffect } from 'react'
import { editorialAPI, clientsAPI } from '../services/api'

const MONTHS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc']
const STATUS_COLOR = {
  todo:        'bg-amber-400',
  in_progress: 'bg-blue-400',
  done:        'bg-teal-400',
  late:        'bg-red-500',
}
const PRIORITY_ICON = { urgent: '🔴', normal: '🟠', low: '⚪' }

export default function CalendarPage() {
  const [tasks,       setTasks]       = useState([])
  const [clients,     setClients]     = useState([])
  const [view,        setView]        = useState('list')   // list | month
  const [importing,   setImporting]   = useState(false)
  const [parsed,      setParsed]      = useState(null)     // tâches extraites à valider
  const [selectedDay, setSelectedDay] = useState(null)
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth())
  const [currentYear,  setCurrentYear]  = useState(new Date().getFullYear())

  const load = () => editorialAPI.list().then(r => setTasks(r.data))

  useEffect(() => {
    load()
    clientsAPI.list().then(r => setClients(r.data))
  }, [])

  const getClientName = (id) => clients.find(c => c.id === id)?.name || ''

  // Import fichier
  const handleFileImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImporting(true)
    try {
      const { data } = await editorialAPI.parse(file)
      setParsed(data.tasks)
    } catch (err) {
      alert('Erreur de lecture du fichier : ' + (err.response?.data?.detail || err.message))
    } finally {
      setImporting(false)
    }
  }

  const confirmImport = async () => {
    await editorialAPI.confirmImport(parsed)
    setParsed(null)
    load()
  }

  // Vue mensuelle
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const firstDay    = new Date(currentYear, currentMonth, 1).getDay()
  const tasksByDay  = {}
  tasks.forEach(t => {
    const d = new Date(t.due_date)
    if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
      const day = d.getDate()
      if (!tasksByDay[day]) tasksByDay[day] = []
      tasksByDay[day].push(t)
    }
  })

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">📅 Calendrier éditorial</h1>
        <div className="flex gap-2">
          {/* Vue toggle */}
          <div className="flex border border-gray-200 rounded-xl overflow-hidden">
            {['list', 'month'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-2 text-sm transition-colors
                  ${view === v ? 'bg-teal-600 text-white' : 'bg-white text-gray-600'}`}>
                {v === 'list' ? 'Liste' : 'Mois'}
              </button>
            ))}
          </div>
          {/* Import */}
          <label className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm cursor-pointer hover:bg-teal-700">
            {importing ? 'Lecture...' : '⬆ Importer brief'}
            <input type="file" accept=".docx,.pdf,.xlsx,.xls" className="hidden"
              onChange={handleFileImport} />
          </label>
        </div>
      </div>

      {/* Validation après import */}
      {parsed && (
        <div className="bg-white border border-teal-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-teal-800">{parsed.length} tâches extraites — Vérifiez avant import</p>
            <div className="flex gap-2">
              <button onClick={() => setParsed(null)}
                className="border px-4 py-2 rounded-xl text-sm text-gray-600">Annuler</button>
              <button onClick={confirmImport}
                className="bg-teal-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-teal-700">
                Confirmer l'import
              </button>
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {parsed.map((t, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl text-sm">
                <span className="text-lg">{PRIORITY_ICON[t.priority] || '⚪'}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{t.title}</p>
                  <p className="text-xs text-gray-400">
                    {t.client_name} · {t.visual_type} · {t.format} · {t.due_date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vue liste */}
      {view === 'list' && (
        <div className="space-y-2">
          {tasks.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">📋</p>
              <p>Aucune tâche. Importez votre calendrier éditorial.</p>
            </div>
          )}
          {tasks.map(task => (
            <div key={task.id}
              className="bg-white border border-gray-200 rounded-2xl p-4 flex items-center gap-4">
              <span className="text-xl">{PRIORITY_ICON[task.priority]}</span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 text-sm">{task.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {getClientName(task.client_id)} · {task.visual_type} · {task.format} · {task.due_date}
                </p>
                {task.brief && (
                  <p className="text-xs text-gray-500 truncate mt-0.5">{task.brief}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${STATUS_COLOR[task.status] || 'bg-gray-300'}`} />
                <span className="text-xs text-gray-400">{task.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vue mensuelle */}
      {view === 'month' && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          {/* Navigation mois */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
            <button onClick={() => {
              if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1) }
              else setCurrentMonth(m => m - 1)
            }} className="text-gray-400 hover:text-gray-600 px-2">‹</button>
            <p className="font-semibold text-gray-800">
              {MONTHS[currentMonth]} {currentYear}
            </p>
            <button onClick={() => {
              if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1) }
              else setCurrentMonth(m => m + 1)
            }} className="text-gray-400 hover:text-gray-600 px-2">›</button>
          </div>

          {/* Grille jours */}
          <div className="grid grid-cols-7 text-center">
            {['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'].map(d => (
              <div key={d} className="py-2 text-xs font-medium text-gray-400 border-b border-gray-100">
                {d}
              </div>
            ))}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-20 border-b border-r border-gray-50" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
              const dayTasks = tasksByDay[day] || []
              const isToday  = day === new Date().getDate() &&
                               currentMonth === new Date().getMonth() &&
                               currentYear  === new Date().getFullYear()
              return (
                <div key={day}
                  className={`h-20 border-b border-r border-gray-50 p-1 cursor-pointer hover:bg-gray-50
                    ${isToday ? 'bg-teal-50' : ''}`}
                  onClick={() => setSelectedDay(day === selectedDay ? null : day)}>
                  <p className={`text-xs font-medium mb-1 w-5 h-5 rounded-full flex items-center justify-center
                    ${isToday ? 'bg-teal-600 text-white' : 'text-gray-600'}`}>
                    {day}
                  </p>
                  {dayTasks.slice(0, 2).map((t, i) => (
                    <div key={i}
                      className={`text-xs px-1 py-0.5 rounded mb-0.5 truncate text-white
                        ${STATUS_COLOR[t.status] || 'bg-gray-300'}`}>
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > 2 && (
                    <p className="text-xs text-gray-400">+{dayTasks.length - 2}</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
```

---

## MODULE 05 — Workflow n8n

### Variables d'environnement n8n
> Settings → Environment Variables

| Variable | Valeur |
|----------|--------|
| `TOGETHER_API_KEY` | Votre clé Together AI |
| `GEMINI_API_KEY` | Votre clé Google Gemini |

### n8n/workflow_styleflow.json

```json
{
  "name": "StyleFlow v3 — Generate Visual",
  "nodes": [
    {
      "parameters": { "httpMethod": "POST", "path": "styleflow-generate", "responseMode": "responseNode" },
      "id": "webhook-trigger", "name": "Webhook Trigger",
      "type": "n8n-nodes-base.webhook", "typeVersion": 1.1, "position": [240, 300]
    },
    {
      "parameters": { "respondWith": "json", "responseBody": "={ \"received\": true }" },
      "id": "respond-202", "name": "Respond 202",
      "type": "n8n-nodes-base.respondToWebhook", "typeVersion": 1, "position": [460, 180]
    },
    {
      "parameters": {
        "conditions": { "conditions": [{ "leftValue": "={{ $json.body.type }}", "rightValue": "carousel", "operator": { "type": "string", "operation": "equals" } }] }
      },
      "id": "is-carousel", "name": "Is Carousel?",
      "type": "n8n-nodes-base.if", "typeVersion": 2, "position": [460, 380]
    },
    {
      "parameters": {
        "method": "POST", "url": "https://api.together.xyz/v1/images/generations",
        "sendHeaders": true,
        "headerParameters": { "parameters": [{ "name": "Authorization", "value": "Bearer {{ $env.TOGETHER_API_KEY }}" }, { "name": "Content-Type", "value": "application/json" }] },
        "sendBody": true, "specifyBody": "json",
        "jsonBody": "={\n  \"model\": \"black-forest-labs/FLUX.1-schnell-Free\",\n  \"prompt\": \"{{ $('Webhook Trigger').item.json.body.prompt }}\",\n  \"width\": {{ $('Webhook Trigger').item.json.body.dimensions.split('x')[0] }},\n  \"height\": {{ $('Webhook Trigger').item.json.body.dimensions.split('x')[1] }},\n  \"steps\": 4, \"n\": 1\n}"
      },
      "id": "together-single", "name": "Together AI Single",
      "type": "n8n-nodes-base.httpRequest", "typeVersion": 4.2, "position": [700, 260]
    },
    {
      "parameters": {
        "mode": "runOnceForEachItem",
        "jsCode": "const body = $('Webhook Trigger').item.json.body;\nconst n = body.slides_count || 8;\nreturn Array.from({length: n}, (_, i) => ({\n  json: {\n    slide_index: i,\n    prompt: `${body.prompt}, slide ${i+1} of ${n}, cohesive visual series`,\n    dimensions: body.dimensions,\n    job_id: body.job_id\n  }\n}));"
      },
      "id": "carousel-split", "name": "Split Carousel",
      "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [700, 500]
    },
    {
      "parameters": {
        "method": "POST", "url": "https://api.together.xyz/v1/images/generations",
        "sendHeaders": true,
        "headerParameters": { "parameters": [{ "name": "Authorization", "value": "Bearer {{ $env.TOGETHER_API_KEY }}" }, { "name": "Content-Type", "value": "application/json" }] },
        "sendBody": true, "specifyBody": "json",
        "jsonBody": "={\n  \"model\": \"black-forest-labs/FLUX.1-schnell-Free\",\n  \"prompt\": \"{{ $json.prompt }}\",\n  \"width\": {{ $json.dimensions.split('x')[0] }},\n  \"height\": {{ $json.dimensions.split('x')[1] }},\n  \"steps\": 4, \"n\": 1\n}"
      },
      "id": "together-carousel", "name": "Together AI Carousel Slide",
      "type": "n8n-nodes-base.httpRequest", "typeVersion": 4.2, "position": [920, 500]
    },
    {
      "parameters": {
        "mode": "runOnceForAllItems",
        "jsCode": "const urls = $input.all().map(i => i.json.data?.[0]?.url || i.json.data?.[0]?.b64_json || '');\nreturn [{ json: { image_urls: urls, job_id: $('Webhook Trigger').first().json.body.job_id } }];"
      },
      "id": "aggregate-carousel", "name": "Aggregate Carousel",
      "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [1140, 500]
    },
    {
      "parameters": {
        "mode": "runOnceForEachItem",
        "jsCode": "const data = $input.item.json;\nconst url = data.data?.[0]?.url || data.data?.[0]?.b64_json || '';\nreturn [{ json: { image_urls: [url], job_id: $('Webhook Trigger').item.json.body.job_id } }];"
      },
      "id": "extract-single", "name": "Extract Single",
      "type": "n8n-nodes-base.code", "typeVersion": 2, "position": [920, 260]
    },
    {
      "parameters": {
        "method": "POST", "url": "={{ $('Webhook Trigger').item.json.body.callback_url }}",
        "sendHeaders": true,
        "headerParameters": { "parameters": [{ "name": "Content-Type", "value": "application/json" }] },
        "sendBody": true, "specifyBody": "json",
        "jsonBody": "={\n  \"job_id\": \"{{ $('Webhook Trigger').item.json.body.job_id }}\",\n  \"status\": \"done\",\n  \"result_urls\": {{ JSON.stringify($json.image_urls) }},\n  \"secret\": \"{{ $('Webhook Trigger').item.json.body.secret }}\"\n}"
      },
      "id": "callback-backend", "name": "Callback Backend",
      "type": "n8n-nodes-base.httpRequest", "typeVersion": 4.2, "position": [1360, 380]
    }
  ],
  "connections": {
    "Webhook Trigger":            { "main": [[{ "node": "Respond 202", "type": "main", "index": 0 }, { "node": "Is Carousel?", "type": "main", "index": 0 }]] },
    "Is Carousel?":               { "main": [[{ "node": "Split Carousel", "type": "main", "index": 0 }], [{ "node": "Together AI Single", "type": "main", "index": 0 }]] },
    "Together AI Single":         { "main": [[{ "node": "Extract Single", "type": "main", "index": 0 }]] },
    "Extract Single":             { "main": [[{ "node": "Callback Backend", "type": "main", "index": 0 }]] },
    "Split Carousel":             { "main": [[{ "node": "Together AI Carousel Slide", "type": "main", "index": 0 }]] },
    "Together AI Carousel Slide": { "main": [[{ "node": "Aggregate Carousel", "type": "main", "index": 0 }]] },
    "Aggregate Carousel":         { "main": [[{ "node": "Callback Backend", "type": "main", "index": 0 }]] }
  },
  "settings": { "executionOrder": "v1" }
}
```

---

## frontend/src/services/api.js

```javascript
import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sf_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('sf_token')
    window.location.href = '/login'
  }
  return Promise.reject(err)
})

export const authAPI = {
  register: (email, password, name) => api.post('/auth/register', { email, password, name }),
  login:    (email, password)       => api.post('/auth/login',    { email, password }),
  me:       ()                      => api.get('/auth/me'),
}

export const clientsAPI = {
  list:       ()             => api.get('/clients'),
  create:     (data)         => api.post('/clients', data),
  update:     (id, data)     => api.put(`/clients/${id}`, data),
  delete:     (id)           => api.delete(`/clients/${id}`),
  uploadLogo: (id, file)     => { const fd = new FormData(); fd.append('file', file); return api.post(`/clients/${id}/logo`, fd) },
  uploadFont: (id, role, file) => { const fd = new FormData(); fd.append('file', file); return api.post(`/clients/${id}/font?font_role=${role}`, fd) },
  updatePrompt: (id, prompt) => api.put(`/clients/${id}/prompt`, { prompt }),
}

export const reversePromptAPI = {
  analyze:       (clientId, files) => { const fd = new FormData(); files.forEach(f => fd.append('files', f)); return api.post(`/reverse-prompt/${clientId}/analyze`, fd) },
  references:    (clientId)        => api.get(`/reverse-prompt/${clientId}/references`),
  promptHistory: (clientId)        => api.get(`/reverse-prompt/${clientId}/prompt-history`),
}

export const projectsAPI = {
  listByClient: (clientId)  => api.get(`/projects?client_id=${clientId}`),
  create:       (data)      => api.post('/projects', data),
  delete:       (id)        => api.delete(`/projects/${id}`),
}

export const jobsAPI = {
  create:   (data)               => api.post('/jobs', data),
  list:     (params = {})        => api.get('/jobs', { params }),
  get:      (id)                 => api.get(`/jobs/${id}`),
  duplicate: (jobId, newSubject) => api.post('/jobs/duplicate', { job_id: jobId, new_subject: newSubject }),
  annotate: (id, annotation)     => api.patch(`/jobs/${id}/annotation`, null, { params: { annotation } }),
}

export const promptRulesAPI = {
  list:     ()     => api.get('/prompt-rules'),
  create:   (data) => api.post('/prompt-rules', data),
  update:   (id, data) => api.put(`/prompt-rules/${id}`, data),
  delete:   (id)   => api.delete(`/prompt-rules/${id}`),
  assemble: (data) => api.post('/prompt-rules/assemble', data),
}

export const editorialAPI = {
  parse:         (file)   => { const fd = new FormData(); fd.append('file', file); return api.post('/editorial/import/parse', fd) },
  confirmImport: (tasks)  => api.post('/editorial/import/confirm', { tasks }),
  list:          (params = {}) => api.get('/editorial/tasks', { params }),
  today:         ()       => api.get('/editorial/tasks/today'),
  create:        (data)   => api.post('/editorial/tasks', null, { params: data }),
  update:        (id, data) => api.patch(`/editorial/tasks/${id}`, null, { params: data }),
}

export default api
```

---

## frontend/src/store.js

```javascript
import { create } from 'zustand'
import { authAPI } from './services/api'

export const useStore = create((set, get) => ({
  user:       null,
  token:      localStorage.getItem('sf_token'),
  todayCount: 0,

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
    set({ token: null, user: null, todayCount: 0 })
  },

  fetchMe: async () => {
    try {
      const { data } = await authAPI.me()
      set({ user: data })
    } catch {
      get().logout()
    }
  },

  updateCredits:  (n)   => set(s => ({ user: s.user ? { ...s.user, credits: n } : null })),
  setTodayCount:  (n)   => set({ todayCount: n }),
}))
```

---

## 9. Règles absolues pour l'IA

### Backend

| Règle | Détail |
|-------|--------|
| async/await partout | Toutes les routes ET les accès DB sont async |
| Validation Pydantic | Chaque body est un BaseModel. Jamais de dict brut |
| Vérifier ownership | Toujours filtrer par user_id. Un user ne voit que ses données |
| Jamais de clés en dur | Toujours os.getenv() |
| Rembourser si erreur | Dans le callback n8n, si status=error → rembourser credits_used |
| 402 si crédits insuffisants | Lever HTTPException(402) avant de créer le job |
| Fire-and-forget n8n | Timeout 5s. Retourner 202 sans attendre |
| result_urls toujours liste | Tableau JSON même pour 1 image |
| task_id → marquer done | Quand job done, marquer la tâche éditoriale done automatiquement |
| Prompt Builder | Toujours assembler via /prompt-rules/assemble avant génération |

### Frontend

| Règle | Détail |
|-------|--------|
| Zustand pour l'état global | user, token, credits, todayCount dans le store |
| Axios avec intercepteurs | JWT injecté automatiquement |
| Polling 3s | useJobPoller avec setInterval. Pas de WebSocket |
| Vérifier crédits avant envoi | Bouton disabled si crédits insuffisants |
| Prefill depuis calendrier | GeneratePage lit location.state?.prefill |
| user_texts toujours tableau | Envoyer [] si vide, jamais null |
| JSZip en frontend | Pas de ZIP côté backend. Tout se fait en JS |
| Noms de fichiers intelligents | Toujours via buildFilename() de utils/filename.js |

### Calendrier éditorial

| Règle | Détail |
|-------|--------|
| Toujours valider avant import | Jamais d'import direct sans afficher les tâches parsées |
| Gemini peut se tromper | L'utilisateur valide/corrige ligne par ligne |
| Tâches en retard | Calculées dynamiquement au GET /tasks (due_date < today ET status != done) |
| job_id dans la tâche | Toujours lier le job généré à la tâche source |
| Marquer done automatiquement | Quand le job callback=done, la tâche passe done aussi |

---

## 10. Ordre d'implémentation — 6 Sprints

### Sprint 1 — Infrastructure (Jour 1)
| # | Tâche | Validation |
|---|-------|-----------|
| 1 | docker-compose up -d | pgAdmin accessible :5050 |
| 2 | database.py + models.py | Import sans erreur |
| 3 | auth_service.py + auth.py | POST /register crée un user |
| 4 | main.py avec tous les routers | GET /health retourne ok |
| 5 | LoginPage + store.js | Token dans localStorage |

### Sprint 2 — Clients & Style (Jours 2-3)
| # | Tâche | Validation |
|---|-------|-----------|
| 6 | clients.py avec charte graphique | CRUD complet + upload logo |
| 7 | reverse_prompt.py | Upload image → Gemini → prompt extrait |
| 8 | ClientsPage avec onglet "Style & Référence" | Voir couleurs + uploader images |
| 9 | prompt_rules.py + /assemble | Assembler un prompt depuis 3 niveaux |

### Sprint 3 — Génération (Jours 4-5)
| # | Tâche | Validation |
|---|-------|-----------|
| 10 | jobs.py complet | POST /jobs retourne job_id pending |
| 11 | Importer workflow n8n | Webhook actif, URL dans .env |
| 12 | Tester n8n → Together AI → callback | Job passe à done en DB |
| 13 | useJobPoller.js | Statut mis à jour toutes les 3s |
| 14 | GeneratePage avec StylePreview | Générer depuis interface |

### Sprint 4 — Projets & Galerie (Jour 6)
| # | Tâche | Validation |
|---|-------|-----------|
| 15 | projects.py | CRUD projets par client |
| 16 | ProjectsPage grille | Voir tous les visuels générés |
| 17 | JSZip download | ZIP téléchargé avec noms intelligents |
| 18 | Annotations | Note sur chaque visuel |
| 19 | Duplication | Regénérer variante depuis job existant |

### Sprint 5 — Calendrier éditorial (Jours 7-8)
| # | Tâche | Validation |
|---|-------|-----------|
| 20 | editorial.py /import/parse | Upload Excel → Gemini → liste tâches |
| 21 | /import/confirm | Tâches importées en DB |
| 22 | /tasks/today | Retourne urgents + normaux + retard |
| 23 | CalendarPage liste + import | Voir et valider les tâches |
| 24 | TodayPage complète | Alertes + bouton Générer pré-rempli |

### Sprint 6 — Finitions (Jour 9-10)
| # | Tâche | Validation |
|---|-------|-----------|
| 25 | Vue mensuelle calendrier | Grille avec couleurs par statut |
| 26 | Badge sidebar Aujourd'hui | Nombre de tâches restantes |
| 27 | Templates de prompt | Sauvegarder et réutiliser |
| 28 | Test end-to-end complet | Brief → Génération → ZIP → Livraison |

---

## 11. Prompts prêts à l'emploi

### Prompt de contexte — À envoyer EN PREMIER dans chaque session

```
Je travaille sur StyleFlow AI v3.0, un outil d'automatisation de production visuelle
pour designer graphique en agence de communication.

Stack complet :
- Frontend  : React 18 + Vite + Tailwind CSS (port 5173)
- Backend   : Python 3.12 + FastAPI (port 8000)
- Orch.     : n8n Docker local (port 5678)
- DB        : PostgreSQL 16 Docker (port 5432)
- Image IA  : Together AI FLUX.1 Schnell (gratuit 3 mois)
- Vision IA : Google Gemini 2.0 Flash (Reverse Prompting + parsing briefs)
- Stockage  : Cloudinary Free

Principe directeur : 3 clics maximum pour produire un visuel livrable.

Règles strictes :
1. Backend : toujours async/await, Pydantic, vérifier user_id ownership
2. Frontend : Zustand, Axios intercepteurs, polling 3s, prefill depuis calendrier
3. Jamais de clés en dur — toujours os.getenv()
4. Crédits débités AVANT, remboursés si erreur
5. Quand job done → tâche éditoriale marquée done automatiquement
6. Import calendrier : toujours validation humaine avant confirmation
7. ZIP : généré en frontend avec JSZip, jamais côté backend
8. Noms de fichiers : toujours via buildFilename() — Client_Projet_Type_Format_vN.jpg
```

### Prompt pour générer un module

```
[Après avoir envoyé le prompt de contexte]

Génère [NOM DU FICHIER / MODULE] pour StyleFlow AI v3.0.

Ce fichier doit implémenter :
- [Fonctionnalité 1]
- [Fonctionnalité 2]

Respecter toutes les règles du projet. Ne pas réécrire ce qui existe déjà.
```

### Prompt de debug

```
Erreur dans StyleFlow AI v3.0 :

[COLLER L'ERREUR COMPLÈTE]

Fichier : [NOM]
Code actuel :
[COLLER LE CODE]

Montrer uniquement la correction, pas le fichier entier.
```

---

## 12. Dépannage

| Problème | Cause | Solution |
|----------|-------|----------|
| Connection refused 5432 | PostgreSQL arrêté | `docker-compose up -d` |
| Module not found Python | venv non activé | `.\venv\Scripts\Activate.ps1` |
| CORS error | FRONTEND_URL mal configuré | Vérifier .env |
| Job bloqué en pending | n8n inactif | Vérifier workflow activé dans n8n |
| 401 partout | Token expiré | Se déconnecter/reconnecter |
| Callback 403 | Secret différent | Vérifier N8N_CALLBACK_SECRET dans .env et n8n |
| Gemini parse mal le brief | Document mal structuré | Vérifier que le fichier a des colonnes/lignes claires |
| ZIP vide | CORS sur les URLs Cloudinary | Activer cross-origin sur Cloudinary |
| Tâches non marquées done | task_id absent du job | Vérifier que prefill.task_id est bien passé à GeneratePage |
| Prompt Final = sujet seulement | Pas de règles configurées | Créer au moins 1 règle globale dans /prompt-rules |
| pgAdmin ne trouve pas la DB | Hostname incorrect | Utiliser `host.docker.internal` dans pgAdmin |