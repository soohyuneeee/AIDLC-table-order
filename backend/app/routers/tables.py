from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.utils.auth_deps import require_admin, get_current_user
from app.schemas.table import TableCreate, TableInfoResponse, TableSummaryResponse
from app.schemas.common import SuccessResponse
from app.services.table_service import TableService

router = APIRouter()

@router.get("", response_model=list[TableInfoResponse])
@router.get("/", response_model=list[TableInfoResponse], include_in_schema=False)
async def list_tables(
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await TableService.get_tables(db, current_user["store_id"])

@router.post("", response_model=TableInfoResponse)
@router.post("/", response_model=TableInfoResponse, include_in_schema=False)
async def create_table(
    data: TableCreate,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await TableService.create_table(db, current_user["store_id"], data)

@router.post("/{table_id}/complete", response_model=SuccessResponse)
async def complete_session(
    table_id: int,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    await TableService.complete_session(db, table_id)
    return SuccessResponse()

@router.get("/{table_id}/summary", response_model=TableSummaryResponse)
async def get_table_summary(
    table_id: int,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await TableService.get_table_summary(db, table_id)
