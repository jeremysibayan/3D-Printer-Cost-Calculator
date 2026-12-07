import logging
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import Base, engine
from app import models  # noqa: F401 - registers all SQLAlchemy models
from app.routers import (
    cost_calculator, 
    print_queue, 
    saved_builds, 
    shop, 
    user,
    messages,
)

from pathlib import Path
from fastapi.staticfiles import StaticFiles


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("printcost.api")


Base.metadata.create_all(bind=engine)

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(
    title="PrintCost API",
    version="1.0.0",
)

app.mount(
    "/uploads",
    StaticFiles(directory=UPLOAD_DIR),
    name="uploads",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start_time) * 1000
    logger.info(
        "%s %s -> %s (%.2f ms)",
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


app.include_router(user.router, prefix="/api", tags=["Authentication and Users"])
app.include_router(cost_calculator.router, prefix="/api", tags=["Cost Calculator"])
app.include_router(shop.router, prefix="/api", tags=["Shop"])
app.include_router(saved_builds.router, prefix="/api", tags=["Saved Builds"])
app.include_router(print_queue.router, prefix="/api", tags=["Print Queue"])
app.include_router(messages.router, prefix="/api", tags=["Messages"])

@app.get("/")
def root():
    return {"message": "PrintCost API is running"}
