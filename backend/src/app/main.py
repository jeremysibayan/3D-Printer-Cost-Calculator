from fastapi import FastAPI
from app.routers import user

app = FastAPI()

app.include_router(user.router, prefix="/api")

@app.get("/")
async def root():
    return {"message": "API is running"}