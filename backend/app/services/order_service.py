from __future__ import annotations

from datetime import datetime, date
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from fastapi import HTTPException
from app.models.order import Order, OrderItem
from app.models.order_history import OrderHistory, OrderHistoryItem
from app.models.menu_item import MenuItem
from app.models.table import TableSession
from app.schemas.order import OrderCreate, OrderStatusUpdate
from app.services.sse_service import sse_service

VALID_TRANSITIONS = {
    "pending": "preparing",
    "preparing": "completed",
}

class OrderService:
    @staticmethod
    async def create_order(db: AsyncSession, data: OrderCreate) -> Order:
        # Validate session is active
        session_result = await db.execute(
            select(TableSession).where(TableSession.id == data.session_id, TableSession.is_active == True)
        )
        session = session_result.scalar_one_or_none()
        if not session:
            raise HTTPException(status_code=400, detail="No active session found")

        # Generate order number
        today = date.today()
        count_result = await db.execute(
            select(func.count(Order.id)).where(
                func.date(Order.created_at) == today
            )
        )
        seq = count_result.scalar() + 1
        order_number = f"ORD-{today.strftime('%Y%m%d')}-{seq:03d}"

        # Build order items and calculate total
        total_amount = 0
        order_items = []
        for item_data in data.items:
            menu_result = await db.execute(
                select(MenuItem).where(MenuItem.id == item_data.menu_item_id, MenuItem.is_active == True)
            )
            menu_item = menu_result.scalar_one_or_none()
            if not menu_item:
                raise HTTPException(status_code=400, detail=f"Menu item {item_data.menu_item_id} not found or inactive")

            unit_price = item_data.override_price if item_data.override_price is not None else menu_item.price
            order_items.append(OrderItem(
                menu_item_id=menu_item.id,
                menu_name=menu_item.name,
                quantity=item_data.quantity,
                unit_price=unit_price,
            ))
            total_amount += unit_price * item_data.quantity

        order = Order(
            table_id=data.table_id, session_id=data.session_id,
            order_number=order_number, status="pending", total_amount=total_amount
        )
        order.items = order_items
        db.add(order)
        await db.commit()
        await db.refresh(order)
        await db.refresh(order, ["items"])

        # Broadcast SSE
        # Get store_id from session -> table
        from app.models.table import TableInfo
        table_result = await db.execute(select(TableInfo).where(TableInfo.id == data.table_id))
        table = table_result.scalar_one_or_none()
        store_id = table.store_id if table else None

        await sse_service.broadcast_order_event("new_order", {
            "order_id": order.id, "table_id": order.table_id,
            "order_number": order.order_number, "total_amount": order.total_amount,
            "status": order.status
        }, store_id=store_id)

        return order

    @staticmethod
    async def get_table_orders(db: AsyncSession, table_id: int, session_id: int) -> list[Order]:
        result = await db.execute(
            select(Order).where(Order.table_id == table_id, Order.session_id == session_id)
            .order_by(Order.created_at.desc())
        )
        orders = list(result.scalars().unique().all())
        # Eager load items
        for order in orders:
            await db.refresh(order, ["items"])
        return orders

    @staticmethod
    async def update_order_status(db: AsyncSession, order_id: int, data: OrderStatusUpdate, store_id: int) -> Order:
        result = await db.execute(select(Order).where(Order.id == order_id))
        order = result.scalar_one_or_none()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        expected_next = VALID_TRANSITIONS.get(order.status)
        if data.status != expected_next:
            raise HTTPException(status_code=400, detail=f"Invalid status transition: {order.status} -> {data.status}")

        order.status = data.status
        await db.commit()
        await db.refresh(order, ["items"])

        await sse_service.broadcast_order_event("order_status_changed", {
            "order_id": order.id, "table_id": order.table_id,
            "order_number": order.order_number, "new_status": order.status
        }, store_id=store_id)
        await sse_service.broadcast_table_event(order.table_id, "order_status_changed", {
            "order_id": order.id, "order_number": order.order_number, "new_status": order.status
        })

        return order

    @staticmethod
    async def delete_order(db: AsyncSession, order_id: int, store_id: int) -> None:
        result = await db.execute(select(Order).where(Order.id == order_id))
        order = result.scalar_one_or_none()
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")

        table_id = order.table_id
        await db.delete(order)
        await db.commit()

        await sse_service.broadcast_order_event("order_deleted", {
            "order_id": order_id, "table_id": table_id
        }, store_id=store_id)
        await sse_service.broadcast_table_event(table_id, "order_deleted", {
            "order_id": order_id
        })

    @staticmethod
    async def get_order_history(db: AsyncSession, table_id: int, date_from: date | None = None, date_to: date | None = None) -> list[OrderHistory]:
        query = select(OrderHistory).where(OrderHistory.table_id == table_id)
        if date_from:
            query = query.where(func.date(OrderHistory.archived_at) >= date_from)
        if date_to:
            query = query.where(func.date(OrderHistory.archived_at) <= date_to)
        query = query.order_by(OrderHistory.archived_at.desc())
        result = await db.execute(query)
        histories = list(result.scalars().unique().all())
        for h in histories:
            await db.refresh(h, ["items"])
        return histories

    @staticmethod
    async def archive_session_orders(db: AsyncSession, table_id: int, session_id: int) -> None:
        """Move current session orders to history tables"""
        result = await db.execute(
            select(Order).where(Order.table_id == table_id, Order.session_id == session_id)
        )
        orders = list(result.scalars().unique().all())

        for order in orders:
            await db.refresh(order, ["items"])
            history = OrderHistory(
                table_id=order.table_id, session_id=order.session_id,
                order_number=order.order_number, status=order.status,
                total_amount=order.total_amount, created_at=order.created_at
            )
            db.add(history)
            await db.flush()

            for item in order.items:
                history_item = OrderHistoryItem(
                    order_history_id=history.id, menu_name=item.menu_name,
                    quantity=item.quantity, unit_price=item.unit_price
                )
                db.add(history_item)

            await db.delete(order)

        await db.commit()
