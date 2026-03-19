from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.services.stats_service import StatsService

router = APIRouter()

@router.get("/daily-sales")
async def get_daily_sales(db: AsyncSession = Depends(get_db)):
    sales = await StatsService.get_daily_sales(db)
    return sales
