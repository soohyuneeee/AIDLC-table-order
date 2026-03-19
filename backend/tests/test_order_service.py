import pytest
from unittest.mock import patch, AsyncMock
from app.services.order_service import OrderService
from app.schemas.order import OrderCreate, OrderItemCreate, OrderStatusUpdate

@pytest.mark.asyncio
async def test_create_order(db, table_info, table_session, menu_item):
    data = OrderCreate(
        table_id=table_info.id, session_id=table_session.id,
        items=[OrderItemCreate(menu_item_id=menu_item.id, quantity=2)]
    )
    with patch("app.services.order_service.sse_service") as mock_sse:
        mock_sse.broadcast_order_event = AsyncMock()
        order = await OrderService.create_order(db, data)

    assert order.order_number.startswith("ORD-")
    assert order.status == "pending"
    assert order.total_amount == 20000
    assert len(order.items) == 1

@pytest.mark.asyncio
async def test_create_order_inactive_session(db, table_info, table_session):
    table_session.is_active = False
    await db.commit()

    from fastapi import HTTPException
    data = OrderCreate(
        table_id=table_info.id, session_id=table_session.id,
        items=[OrderItemCreate(menu_item_id=1, quantity=1)]
    )
    with pytest.raises(HTTPException) as exc_info:
        await OrderService.create_order(db, data)
    assert exc_info.value.status_code == 400

@pytest.mark.asyncio
async def test_update_order_status(db, table_info, table_session, menu_item, store):
    data = OrderCreate(
        table_id=table_info.id, session_id=table_session.id,
        items=[OrderItemCreate(menu_item_id=menu_item.id, quantity=1)]
    )
    with patch("app.services.order_service.sse_service") as mock_sse:
        mock_sse.broadcast_order_event = AsyncMock()
        mock_sse.broadcast_table_event = AsyncMock()
        order = await OrderService.create_order(db, data)

        updated = await OrderService.update_order_status(
            db, order.id, OrderStatusUpdate(status="preparing"), store.id
        )
    assert updated.status == "preparing"

@pytest.mark.asyncio
async def test_invalid_status_transition(db, table_info, table_session, menu_item, store):
    from fastapi import HTTPException
    data = OrderCreate(
        table_id=table_info.id, session_id=table_session.id,
        items=[OrderItemCreate(menu_item_id=menu_item.id, quantity=1)]
    )
    with patch("app.services.order_service.sse_service") as mock_sse:
        mock_sse.broadcast_order_event = AsyncMock()
        mock_sse.broadcast_table_event = AsyncMock()
        order = await OrderService.create_order(db, data)

        with pytest.raises(HTTPException) as exc_info:
            await OrderService.update_order_status(
                db, order.id, OrderStatusUpdate(status="completed"), store.id
            )
    assert exc_info.value.status_code == 400

@pytest.mark.asyncio
async def test_get_table_orders(db, table_info, table_session, menu_item):
    data = OrderCreate(
        table_id=table_info.id, session_id=table_session.id,
        items=[OrderItemCreate(menu_item_id=menu_item.id, quantity=1)]
    )
    with patch("app.services.order_service.sse_service") as mock_sse:
        mock_sse.broadcast_order_event = AsyncMock()
        await OrderService.create_order(db, data)

    orders = await OrderService.get_table_orders(db, table_info.id, table_session.id)
    assert len(orders) == 1
