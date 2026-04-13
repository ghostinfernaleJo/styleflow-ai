from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, JSON, Boolean, Date
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import uuid


class User(Base):
    __tablename__ = "users"
    id                = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email             = Column(String, unique=True, nullable=False)
    password_hash     = Column(String, nullable=False)
    name              = Column(String, nullable=False)
    credits           = Column(Integer, default=2)
    tier              = Column(String,  default="free") # free, starter, pro
    last_reset_date   = Column(DateTime, default=datetime.utcnow)
    profile_photo_url = Column(String, nullable=True)
    created_at        = Column(DateTime, default=datetime.utcnow)

    clients           = relationship("Client",          back_populates="user", cascade="all, delete")
    jobs              = relationship("Job",             back_populates="user", cascade="all, delete")
    projects          = relationship("Project",         back_populates="user", cascade="all, delete")
    prompt_rules      = relationship("PromptRule",      back_populates="user", cascade="all, delete")
    prompt_templates  = relationship("PromptTemplate",  back_populates="user", cascade="all, delete")
    carousel_templates = relationship("CarouselTemplate", back_populates="user", cascade="all, delete")
    editorial_tasks   = relationship("EditorialTask",   back_populates="user", cascade="all, delete")
    avatars           = relationship("Avatar",           back_populates="user", cascade="all, delete")


class Client(Base):
    __tablename__ = "clients"
    id                  = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id             = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    name                = Column(String, nullable=False)
    sector              = Column(String)
    logo_url            = Column(String)
    logo_white_url      = Column(String)
    logo_black_url      = Column(String)
    color_primary       = Column(String, default="#000000")
    color_secondary     = Column(String, default="#FFFFFF")
    color_accent        = Column(String)
    font_primary        = Column(String)
    font_secondary      = Column(String)
    font_primary_url    = Column(String)
    font_secondary_url  = Column(String)
    prompt_mere         = Column(Text)
    delivery_formats    = Column(JSON, default=lambda: ["1080x1080"])
    created_at          = Column(DateTime, default=datetime.utcnow)
    user                = relationship("User",            back_populates="clients")
    jobs                = relationship("Job",             back_populates="client")
    assets              = relationship("BrandAsset",      back_populates="client", cascade="all, delete")
    projects            = relationship("Project",         back_populates="client", cascade="all, delete")
    reference_images    = relationship("ReferenceImage",  back_populates="client", cascade="all, delete")
    prompt_history      = relationship("PromptHistory",   back_populates="client", cascade="all, delete")
    carousel_templates  = relationship("CarouselTemplate", back_populates="client")


class ReferenceImage(Base):
    __tablename__ = "reference_images"
    id               = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    client_id        = Column(UUID(as_uuid=True), ForeignKey("clients.id"), nullable=False)
    url              = Column(String, nullable=False)
    extracted_prompt = Column(Text)
    is_active        = Column(Boolean, default=True)
    created_at       = Column(DateTime, default=datetime.utcnow)
    client           = relationship("Client", back_populates="reference_images")


class PromptHistory(Base):
    __tablename__ = "prompt_history"
    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    client_id   = Column(UUID(as_uuid=True), ForeignKey("clients.id"), nullable=False)
    prompt      = Column(Text, nullable=False)
    source      = Column(String, default="manual")
    created_at  = Column(DateTime, default=datetime.utcnow)
    client      = relationship("Client", back_populates="prompt_history")


class PromptRule(Base):
    __tablename__ = "prompt_rules"
    id                = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id           = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    level             = Column(String, nullable=False)
    client_id         = Column(UUID(as_uuid=True), ForeignKey("clients.id"))
    visual_type       = Column(String)
    style_rule        = Column(Text)
    message_structure = Column(Text)
    text_zone_rule    = Column(Text)
    color_rule        = Column(Text)
    technical_rule    = Column(Text)
    created_at        = Column(DateTime, default=datetime.utcnow)
    user              = relationship("User", back_populates="prompt_rules")


class PromptTemplate(Base):
    __tablename__ = "prompt_templates"
    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id     = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    client_id   = Column(UUID(as_uuid=True), ForeignKey("clients.id"))
    name        = Column(String, nullable=False)
    visual_type = Column(String)
    prompt      = Column(Text, nullable=False)
    usage_count = Column(Integer, default=0)
    created_at  = Column(DateTime, default=datetime.utcnow)
    user        = relationship("User", back_populates="prompt_templates")


class CarouselTemplate(Base):
    __tablename__ = "carousel_templates"
    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id       = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    client_id     = Column(UUID(as_uuid=True), ForeignKey("clients.id"))
    name          = Column(String, nullable=False)
    slides        = Column(JSON, nullable=False)
    style_prompt  = Column(Text)
    color_palette = Column(JSON)
    dimensions    = Column(String, default="1080x1080")
    preview_urls  = Column(JSON, default=list)
    created_at    = Column(DateTime, default=datetime.utcnow)
    user          = relationship("User",   back_populates="carousel_templates")
    client        = relationship("Client", back_populates="carousel_templates")


class Project(Base):
    __tablename__ = "projects"
    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id     = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    client_id   = Column(UUID(as_uuid=True), ForeignKey("clients.id"), nullable=False)
    name        = Column(String, nullable=False)
    description = Column(Text)
    status      = Column(String, default="active")
    created_at  = Column(DateTime, default=datetime.utcnow)
    user        = relationship("User",   back_populates="projects")
    client      = relationship("Client", back_populates="projects")
    jobs        = relationship("Job",    back_populates="project")


class EditorialTask(Base):
    __tablename__ = "editorial_tasks"
    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id     = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    client_id   = Column(UUID(as_uuid=True), ForeignKey("clients.id"))
    project_id  = Column(UUID(as_uuid=True), ForeignKey("projects.id"))
    title       = Column(String, nullable=False)
    brief       = Column(Text)
    caption     = Column(Text)
    visual_type = Column(String)
    format      = Column(String)
    due_date    = Column(Date, nullable=False)
    priority    = Column(String, default="normal")
    status      = Column(String, default="todo")
    job_id      = Column(UUID(as_uuid=True))
    source      = Column(String, default="manual")
    created_at  = Column(DateTime, default=datetime.utcnow)
    user        = relationship("User", back_populates="editorial_tasks")


class Job(Base):
    __tablename__ = "jobs"
    id                  = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id             = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    client_id           = Column(UUID(as_uuid=True), ForeignKey("clients.id"), nullable=True)
    project_id          = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=True)
    task_id             = Column(UUID(as_uuid=True), ForeignKey("editorial_tasks.id"), nullable=True)
    type                = Column(String, nullable=False)
    mode                = Column(String, default="create")
    status              = Column(String, default="pending")
    engine              = Column(String, default="gemini-2.5-flash-image")
    prompt              = Column(Text, nullable=False)
    prompt_final        = Column(Text)
    user_text           = Column(JSON, default=list)
    smart_fields        = Column(JSON, default=dict)
    slides_count        = Column(Integer, default=1)
    format              = Column(String, default="1080x1080")
    result_urls         = Column(JSON, default=list)
    credits_used        = Column(Integer, default=1)
    annotation          = Column(Text)
    reference_image_url = Column(String)
    personal_photo_url  = Column(String)
    has_personal_photo  = Column(Boolean, default=False)
    custom_logo_url     = Column(String)
    is_duplicate        = Column(Boolean, default=False)
    parent_job_id       = Column(UUID(as_uuid=True))
    error_msg           = Column(Text)
    created_at          = Column(DateTime, default=datetime.utcnow)
    completed_at        = Column(DateTime)
    user                = relationship("User",    back_populates="jobs")
    client              = relationship("Client",  back_populates="jobs")
    project             = relationship("Project", back_populates="jobs")


class BrandAsset(Base):
    __tablename__ = "brand_assets"
    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    client_id  = Column(UUID(as_uuid=True), ForeignKey("clients.id"), nullable=False)
    type       = Column(String, nullable=False)
    name       = Column(String)
    url        = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    client     = relationship("Client", back_populates="assets")


class Avatar(Base):
    __tablename__ = "avatars"
    id         = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id    = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    name       = Column(String(100), nullable=False)
    image_url  = Column(String(500), nullable=False)
    thumbnail_url = Column(String(500), nullable=True)
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    user       = relationship("User", back_populates="avatars")
