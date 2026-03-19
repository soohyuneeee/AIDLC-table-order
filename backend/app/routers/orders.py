from __future__ import annotations

from datetime import date
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.utils.auth_deps import require_admin, require_table, get_current_user
from app.schemas.order import OrderCreate, OrderStatusUpdate, OrderResponse, OrderHistoryResponse
from app.schemas.common import SuccessResponse
from app.services.order_service import OrderService

router = APIRouter()

@router.post("", response_model=OrderResponse)
@router.post("/", response_model=OrderResponse, include_in_schema=False)
async def create_order(
    data: OrderCreate,
    current_user: dict = Depends(require_table),
    db: AsyncSession = Depends(get_db)
):
    return await OrderService.create_order(db, data)

@router.get("/table/{table_id}", response_model=list[OrderResponse])
async def get_table_orders(
    table_id: int,
    session_id: int = Query(...),
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await OrderService.get_table_orders(db, table_id, session_id)

@router.put("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await OrderService.update_order_status(db, order_id, data, current_user["store_id"])

@router.delete("/{order_id}", response_model=SuccessResponse)
async def delete_order(
    order_id: int,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    await OrderService.delete_order(db, order_id, current_user["store_id"])
    return SuccessResponse()

@router.get("/history/{table_id}", response_model=list[OrderHistoryResponse])
async def get_order_history(
    table_id: int,
    date_from: date | None = Query(None),
    date_to: date | None = Query(None),
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await OrderService.get_order_history(db, table_id, date_from, date_to)
