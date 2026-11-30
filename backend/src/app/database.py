from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker


# Store the SQLite database in the backend directory.
DATABASE_PATH = Path(__file__).resolve().parents[2] / "printcost.db"
DATABASE_URL = f"sqlite:///{DATABASE_PATH.as_posix()}"


# Create the database engine.
engine = create_engine(
	DATABASE_URL,
	connect_args={"check_same_thread": False}
)


# Create database sessions.
SessionLocal = sessionmaker(
	autocommit=False,
	autoflush=False,
	bind=engine
)


# Base class for SQLAlchemy models.
Base = declarative_base()
