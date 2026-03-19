from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import init_db
from app.routers import auth, menus, orders, tables, sse, upload, music_ws, stats, combos


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="Table Order API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(menus.router, prefix="/api/menus", tags=["menus"])
app.include_router(orders.router, prefix="/api/orders", tags=["orders"])
app.include_router(tables.router, prefix="/api/tables", tags=["tables"])
app.include_router(sse.router, prefix="/api/sse", tags=["sse"])
app.include_router(upload.router, prefix="/api/upload", tags=["upload"])
app.include_router(music_ws.router, tags=["music"])
app.include_router(stats.router, prefix="/api/stats", tags=["stats"])
app.include_router(combos.router, prefix="/api/combos", tags=["combos"])
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}
