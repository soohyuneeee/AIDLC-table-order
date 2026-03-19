import pytest
from unittest.mock import patch, AsyncMock
from app.services.table_service import TableService
from app.schemas.table import TableCreate

@pytest.mark.asyncio
async def test_create_table(db, store):
    data = TableCreate(table_number=5, password="5678")
    table = await TableService.create_table(db, store.id, data)
    assert table.table_number == 5
    assert table.store_id == store.id

@pytest.mark.asyncio
async def test_duplicate_table(db, store, table_info):
    from fastapi import HTTPException
    data = TableCreate(table_number=1, password="1234")  # table 1 already exists
    with pytest.raises(HTTPException) as exc_info:
        await TableService.create_table(db, store.id, data)
    assert exc_info.value.status_code == 409

@pytest.mark.asyncio
async def test_get_tables(db, store, table_info):
    tables = await TableService.get_tables(db, store.id)
    assert len(tables) >= 1

@pytest.mark.asyncio
async def test_get_table_summary_no_session(db, table_info):
    summary = await TableService.get_table_summary(db, table_info.id)
    assert summary.total_amount == 0
    assert summary.order_count == 0

@pytest.mark.asyncio
async def test_complete_session(db, table_info, table_session):
    with patch("app.services.order_service.sse_service") as mock_sse1:
        mock_sse1.broadcast_order_event = AsyncMock()
        with patch("app.services.table_service.sse_service") as mock_sse2:
            mock_sse2.broadcast_table_event = AsyncMock()
            await TableService.complete_session(db, table_info.id)

    await db.refresh(table_session)
    assert table_session.is_active is False
    assert table_session.completed_at is not None

@pytest.mark.asyncio
async def test_complete_session_no_active(db, table_info):
    from fastapi import HTTPException
    with pytest.raises(HTTPException) as exc_info:
        await TableService.complete_session(db, table_info.id)
    assert exc_info.value.status_code == 400
