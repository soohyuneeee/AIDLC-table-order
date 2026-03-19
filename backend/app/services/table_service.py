from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from app.models.table import TableInfo, TableSession
from app.models.order import Order
from app.schemas.table import TableCreate, TableSummaryResponse
from app.services.auth_service import AuthService
from app.services.sse_service import sse_service

class TableService:
    @staticmethod
    async def get_tables(db: AsyncSession, store_id: int) -> list[TableInfo]:
        result = await db.execute(
            select(TableInfo).where(TableInfo.store_id == store_id).order_by(TableInfo.table_number)
        )
        return list(result.scalars().all())

    @staticmethod
    async def create_table(db: AsyncSession, store_id: int, data: TableCreate) -> TableInfo:
        # Check duplicate
        existing = await db.execute(
            select(TableInfo).where(TableInfo.store_id == store_id, TableInfo.table_number == data.table_number)
        )
        if existing.scalar_one_or_none():
            raise HTTPException(status_code=409, detail="Table number already exists")

        table = TableInfo(
            store_id=store_id, table_number=data.table_number,
            password_hash=AuthService.hash_password(data.password)
        )
        db.add(table)
        await db.commit()
        await db.refresh(table)
        return table

    @staticmethod
    async def complete_session(db: AsyncSession, table_id: int) -> None:
        result = await db.execute(
            select(TableSession).where(TableSession.table_id == table_id, TableSession.is_active == True)
        )
        session = result.scalar_one_or_none()
        if not session:
            raise HTTPException(status_code=400, detail="No active session for this table")

        # Archive orders
        from app.services.order_service import OrderService
        await OrderService.archive_session_orders(db, table_id, session.id)

        # Complete session
        from datetime import datetime
        session.is_active = False
        session.completed_at = datetime.utcnow()
        await db.commit()

        await sse_service.broadcast_table_event(table_id, "session_completed", {
            "table_id": table_id, "session_id": session.id
        })

    @staticmethod
    async def get_table_summary(db: AsyncSession, table_id: int) -> TableSummaryResponse:
        session_result = await db.execute(
            select(TableSession).where(TableSession.table_id == table_id, TableSession.is_active == True)
        )
        session = session_result.scalar_one_or_none()
        if not session:
            return TableSummaryResponse(table_id=table_id, total_amount=0, order_count=0)

        stats = await db.execute(
            select(
                func.coalesce(func.sum(Order.total_amount), 0),
                func.count(Order.id)
            ).where(Order.table_id == table_id, Order.session_id == session.id)
        )
        row = stats.one()
        return TableSummaryResponse(
            table_id=table_id, total_amount=int(row[0]), order_count=row[1], session_id=session.id
        )
