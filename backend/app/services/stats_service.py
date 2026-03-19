from __future__ import annotations

from datetime import date
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.models.order import Order, OrderItem


class StatsService:
    @staticmethod
    async def get_daily_sales(db: AsyncSession) -> dict[int, int]:
        """Get today's order count per menu_item_id."""
        today = date.today()
        result = await db.execute(
            select(OrderItem.menu_item_id, func.sum(OrderItem.quantity))
            .join(Order)
            .where(func.date(Order.created_at) == today)
            .where(OrderItem.menu_item_id.isnot(None))
            .group_by(OrderItem.menu_item_id)
        )
        return {row[0]: int(row[1]) for row in result.all()}
