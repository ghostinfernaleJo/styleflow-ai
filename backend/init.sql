CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─────────────────────────────────────────────
-- UTILISATEURS
-- ─────────────────────────────────────────────
CREATE TABLE users (
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email             VARCHAR(255) UNIQUE NOT NULL,
    password_hash     VARCHAR(255) NOT NULL,
    name              VARCHAR(255) NOT NULL,
    credits           INTEGER NOT NULL DEFAULT 100,
    profile_photo_url VARCHAR(500),
    created_at        TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- CLIENTS
-- ─────────────────────────────────────────────
CREATE TABLE clients (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID REFERENCES users(id) ON DELETE CASCADE,
    name                VARCHAR(255) NOT NULL,
    sector              VARCHAR(100),
    logo_url            VARCHAR(500),
    logo_white_url      VARCHAR(500),
    logo_black_url      VARCHAR(500),
    color_primary       VARCHAR(7) DEFAULT '#000000',
    color_secondary     VARCHAR(7) DEFAULT '#FFFFFF',
    color_accent        VARCHAR(7),
    font_primary        VARCHAR(100),
    font_secondary      VARCHAR(100),
    font_primary_url    VARCHAR(500),
    font_secondary_url  VARCHAR(500),
    prompt_mere         TEXT,
    delivery_formats    JSONB DEFAULT '["1080x1080"]',
    created_at          TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- IMAGES DE REFERENCE (Reverse Prompting)
-- ─────────────────────────────────────────────
CREATE TABLE reference_images (
    id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id        UUID REFERENCES clients(id) ON DELETE CASCADE,
    url              VARCHAR(500) NOT NULL,
    extracted_prompt TEXT,
    is_active        BOOLEAN DEFAULT TRUE,
    created_at       TIMESTAMP DEFAULT NOW()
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
    id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id           UUID REFERENCES users(id) ON DELETE CASCADE,
    level             VARCHAR(20) NOT NULL,
    client_id         UUID REFERENCES clients(id) ON DELETE CASCADE,
    visual_type       VARCHAR(50),
    style_rule        TEXT,
    message_structure TEXT,
    text_zone_rule    TEXT,
    color_rule        TEXT,
    technical_rule    TEXT,
    created_at        TIMESTAMP DEFAULT NOW()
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
-- TEMPLATES CAROUSEL (pixel perfect)
-- ─────────────────────────────────────────────
CREATE TABLE carousel_templates (
    id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID REFERENCES users(id) ON DELETE CASCADE,
    client_id     UUID REFERENCES clients(id) ON DELETE SET NULL,
    name          VARCHAR(255) NOT NULL,
    slides        JSONB NOT NULL,
    style_prompt  TEXT,
    color_palette JSONB,
    dimensions    VARCHAR(20) DEFAULT '1080x1080',
    preview_urls  JSONB DEFAULT '[]',
    created_at    TIMESTAMP DEFAULT NOW()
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
-- CALENDRIER EDITORIAL
-- ─────────────────────────────────────────────
CREATE TABLE editorial_tasks (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
    client_id    UUID REFERENCES clients(id) ON DELETE SET NULL,
    project_id   UUID REFERENCES projects(id) ON DELETE SET NULL,
    title        VARCHAR(255) NOT NULL,
    brief        TEXT,
    caption      TEXT,
    visual_type  VARCHAR(50),
    format       VARCHAR(20),
    due_date     DATE NOT NULL,
    priority     VARCHAR(20) DEFAULT 'normal',
    status       VARCHAR(20) DEFAULT 'todo',
    job_id       UUID,
    source       VARCHAR(20) DEFAULT 'manual',
    created_at   TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- JOBS DE GENERATION
-- ─────────────────────────────────────────────
CREATE TABLE jobs (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID REFERENCES users(id) ON DELETE CASCADE,
    client_id           UUID REFERENCES clients(id) ON DELETE SET NULL,
    project_id          UUID REFERENCES projects(id) ON DELETE SET NULL,
    task_id             UUID REFERENCES editorial_tasks(id) ON DELETE SET NULL,
    type                VARCHAR(50) NOT NULL,
    mode                VARCHAR(20) DEFAULT 'create',
    status              VARCHAR(30) NOT NULL DEFAULT 'pending',
    engine              VARCHAR(60) DEFAULT 'gemini-2.5-flash-image',
    prompt              TEXT NOT NULL,
    prompt_final        TEXT,
    user_text           JSONB DEFAULT '[]',
    smart_fields        JSONB DEFAULT '{}',
    slides_count        INTEGER DEFAULT 1,
    format              VARCHAR(20) DEFAULT '1080x1080',
    result_urls         JSONB DEFAULT '[]',
    credits_used        INTEGER DEFAULT 1,
    annotation          TEXT,
    reference_image_url VARCHAR(500),
    personal_photo_url  VARCHAR(500),
    has_personal_photo  BOOLEAN DEFAULT FALSE,
    custom_logo_url     VARCHAR(500),
    is_duplicate        BOOLEAN DEFAULT FALSE,
    parent_job_id       UUID,
    error_msg           TEXT,
    created_at          TIMESTAMP DEFAULT NOW(),
    completed_at        TIMESTAMP
);

-- ─────────────────────────────────────────────
-- BRAND ASSETS
-- ─────────────────────────────────────────────
CREATE TABLE brand_assets (
    id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id  UUID REFERENCES clients(id) ON DELETE CASCADE,
    type       VARCHAR(50) NOT NULL,
    name       VARCHAR(255),
    url        VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ─────────────────────────────────────────────
-- INDEX
-- ─────────────────────────────────────────────
CREATE INDEX idx_jobs_user_id        ON jobs(user_id);
CREATE INDEX idx_jobs_status         ON jobs(status);
CREATE INDEX idx_jobs_client_id      ON jobs(client_id);
CREATE INDEX idx_jobs_project_id     ON jobs(project_id);
CREATE INDEX idx_clients_user_id     ON clients(user_id);
CREATE INDEX idx_projects_client_id  ON projects(client_id);
CREATE INDEX idx_tasks_due_date      ON editorial_tasks(due_date);
CREATE INDEX idx_tasks_status        ON editorial_tasks(status);
CREATE INDEX idx_carousel_client     ON carousel_templates(client_id);

-- ─────────────────────────────────────────────
-- COMPTE DEMO
-- ─────────────────────────────────────────────
INSERT INTO users (email, name, password_hash, credits)
VALUES (
    'demo@styleflow.local',
    'Agence Demo',
    '$2b$12$mW6MRoIWjTJ850Sn6If72.E8ixW2dkMmk/366nOpnNIrYP2XCXz0i',
    500
);
