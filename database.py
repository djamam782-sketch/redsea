"""SESSION 1 - Connection to the Neon database.

Neon is just an online PostgreSQL database. SQLAlchemy lets us talk to it
using Python classes instead of writing raw SQL.
"""
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

load_dotenv()  # reads the .env file

DATABASE_URL = os.getenv("DATABASE_URL")

# The engine is the actual connection to Neon.
# pool_pre_ping=True checks the connection before using it, because Neon
# "sleeps" when idle and old connections can be dead.
engine = create_engine(DATABASE_URL, pool_pre_ping=True)

# A session is one "conversation" with the database (read/save things).
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    """All our models inherit from this so SQLAlchemy knows they are tables."""
    pass


def get_db():
    """Gives each request its own session and closes it afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
