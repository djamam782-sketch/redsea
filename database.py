"""SESSION 1 - Connection to the Neon database.

Neon is just an online PostgreSQL database. SQLAlchemy lets us talk to it
using Python classes instead of writing raw SQL.
"""
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

load_dotenv()  # reads the .env file

def _clean_url(raw):
    """Accepts the URL even when it was pasted with extra text from Neon,
    for example: psql 'postgresql://...'  or  DATABASE_URL="postgresql://..."."""
    url = (raw or "").strip()
    if url.startswith("DATABASE_URL="):
        url = url.split("=", 1)[1].strip()
    if url.startswith("psql "):
        url = url[5:].strip()
    url = url.strip("'\"")
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    return url


DATABASE_URL = _clean_url(os.getenv("DATABASE_URL"))

# If the URL is missing or wrong, the API must still start (the website keeps
# working and /health explains the problem) instead of crashing at import.
DB_ERROR = None
if not DATABASE_URL:
    DB_ERROR = "DATABASE_URL is not set"
elif not DATABASE_URL.startswith(("postgresql://", "postgresql+psycopg2://", "sqlite://")):
    DB_ERROR = "DATABASE_URL must start with postgresql://"

# The engine is the actual connection to Neon.
# pool_pre_ping=True checks the connection before using it, because Neon
# "sleeps" when idle and old connections can be dead.
try:
    engine = create_engine(DATABASE_URL if not DB_ERROR else "sqlite://", pool_pre_ping=True)
except Exception as exc:  # malformed URL
    DB_ERROR = "DATABASE_URL is not valid: " + type(exc).__name__
    engine = create_engine("sqlite://")

# A session is one "conversation" with the database (read/save things).
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    """All our models inherit from this so SQLAlchemy knows they are tables."""
    pass


def get_db():
    """Gives each request its own session and closes it afterwards."""
    if DB_ERROR:
        from fastapi import HTTPException
        raise HTTPException(status_code=503, detail="Database not configured: " + DB_ERROR)
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
