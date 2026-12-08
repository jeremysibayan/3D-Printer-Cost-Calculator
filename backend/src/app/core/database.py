from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os

# SQLALCHEMY_DATABASE_URL = "postgresql+psycopg://postgres:" + "printcost" + "@localhost:5432/printcost_db" # os.getenv("DATABASE_URL") 

SQLALCHEMY_DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:printcost@localhost:5432/printcost_db",
)

engine = create_engine(SQLALCHEMY_DATABASE_URL)

SessionLocal = sessionmaker(
    autocommit=False, 
    autoflush=False, 
    bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()

    try: 
        yield db
    finally:
        db.close()