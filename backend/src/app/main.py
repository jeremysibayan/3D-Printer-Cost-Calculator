
# To see API doc, run command:
# uvicorn app.main:app --reload --app-dir src

from fastapi import FastAPI

from app.core.database import Base, engine
from app.models.user import User
from app.routers import user

Base.metadata.create_all(bind = engine)

app = FastAPI()

app.include_router(user.router)

@app.get("/")
async def root():
    return {"message": "API is running"}