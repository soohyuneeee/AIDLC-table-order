from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.utils.auth_deps import require_admin, get_current_user
from app.schemas.combo import (
    SecretComboCreate, SecretComboUpdate, SecretComboResponse,
    CartCheckRequest, ComboCheckResponse
)
from app.schemas.common import SuccessResponse
from app.services.combo_service import ComboService

router = APIRouter()


@router.get("", response_model=list[SecretComboResponse])
@router.get("/", response_model=list[SecretComboResponse], include_in_schema=False)
async def list_combos(
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await ComboService.get_combos(db, current_user["store_id"])


@router.post("", response_model=SecretComboResponse)
@router.post("/", response_model=SecretComboResponse, include_in_schema=False)
async def create_combo(
    data: SecretComboCreate,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await ComboService.create_combo(db, current_user["store_id"], data)


@router.put("/{combo_id}", response_model=SecretComboResponse)
async def update_combo(
    combo_id: int,
    data: SecretComboUpdate,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await ComboService.update_combo(db, combo_id, data)


@router.delete("/{combo_id}", response_model=SuccessResponse)
async def delete_combo(
    combo_id: int,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    await ComboService.delete_combo(db, combo_id)
    return SuccessResponse()


@router.put("/{combo_id}/toggle", response_model=SecretComboResponse)
async def toggle_combo(
    combo_id: int,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await ComboService.toggle_combo(db, combo_id)


@router.post("/check", response_model=ComboCheckResponse)
async def check_cart(
    data: CartCheckRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    return await ComboService.check_cart(db, current_user["store_id"], data)
