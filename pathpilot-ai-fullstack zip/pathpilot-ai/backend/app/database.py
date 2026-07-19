"""
Database setup. Uses SQLite by default for development — swap
`DATABASE_URL` in your .env to a MySQL/PostgreSQL connection string
for production; SQLAlchemy handles the rest.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.config.settings import get_settings

settings = get_settings()

# check_same_thread is only needed for SQLite (single-file dev DB)
connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(settings.DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency that yields a DB session and always closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create all tables. Called once at app startup."""
    from app.models import db_models  # noqa: F401 (ensures models are registered)
    Base.metadata.create_all(bind=engine)
