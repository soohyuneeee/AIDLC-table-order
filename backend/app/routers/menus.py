from __future__ import annotations

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.utils.auth_deps import require_admin
from app.schemas.menu import (MenuItemCreate, MenuItemUpdate, MenuItemResponse,
                               MenuOrderUpdate, CategoryCreate, CategoryResponse)
from app.schemas.common import SuccessResponse
from app.services.menu_service import MenuService

router = APIRouter()

@router.get("", response_model=list[MenuItemResponse])
@router.get("/", response_model=list[MenuItemResponse], include_in_schema=False)
async def list_menus(
    category_id: int | None = Query(None),
    store_id: int = Query(...),
    db: AsyncSession = Depends(get_db)
):
    return await MenuService.get_menus(db, store_id, category_id)

@router.get("/categories", response_model=list[CategoryResponse])
async def list_categories(store_id: int = Query(...), db: AsyncSession = Depends(get_db)):
    return await MenuService.get_categories(db, store_id)

@router.get("/{menu_id}", response_model=MenuItemResponse)
async def get_menu(menu_id: int, db: AsyncSession = Depends(get_db)):
    return await MenuService.get_menu(db, menu_id)

@router.post("", response_model=MenuItemResponse)
@router.post("/", response_model=MenuItemResponse, include_in_schema=False)
async def create_menu(
    data: MenuItemCreate,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await MenuService.create_menu(db, current_user["store_id"], data)

@router.put("/{menu_id}", response_model=MenuItemResponse)
async def update_menu(
    menu_id: int,
    data: MenuItemUpdate,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await MenuService.update_menu(db, menu_id, data)

@router.delete("/{menu_id}", response_model=SuccessResponse)
async def delete_menu(
    menu_id: int,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    await MenuService.delete_menu(db, menu_id)
    return SuccessResponse()

@router.put("/order", response_model=SuccessResponse)
async def update_display_order(
    updates: list[MenuOrderUpdate],
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    await MenuService.update_display_order(db, updates)
    return SuccessResponse()

@router.post("/categories", response_model=CategoryResponse)
async def create_category(
    data: CategoryCreate,
    current_user: dict = Depends(require_admin),
    db: AsyncSession = Depends(get_db)
):
    return await MenuService.create_category(db, current_user["store_id"], data)
