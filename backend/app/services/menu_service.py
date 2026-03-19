from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from app.models.menu_item import MenuItem
from app.models.category import Category
from app.schemas.menu import MenuItemCreate, MenuItemUpdate, MenuOrderUpdate, CategoryCreate

class MenuService:
    @staticmethod
    async def get_menus(db: AsyncSession, store_id: int, category_id: int | None = None) -> list[MenuItem]:
        query = (select(MenuItem)
                 .join(Category)
                 .where(Category.store_id == store_id, MenuItem.is_active == True))
        if category_id:
            query = query.where(MenuItem.category_id == category_id)
        query = query.order_by(Category.display_order, MenuItem.display_order)
        result = await db.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def get_menu(db: AsyncSession, menu_id: int) -> MenuItem:
        result = await db.execute(select(MenuItem).where(MenuItem.id == menu_id))
        item = result.scalar_one_or_none()
        if not item:
            raise HTTPException(status_code=404, detail="Menu item not found")
        return item

    @staticmethod
    async def create_menu(db: AsyncSession, store_id: int, data: MenuItemCreate) -> MenuItem:
        # Validate category exists and belongs to store
        cat_result = await db.execute(
            select(Category).where(Category.id == data.category_id, Category.store_id == store_id)
        )
        if not cat_result.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Category not found")

        # Get max display_order in category
        max_order = await db.execute(
            select(func.coalesce(func.max(MenuItem.display_order), 0))
            .where(MenuItem.category_id == data.category_id)
        )
        next_order = max_order.scalar() + 1

        item = MenuItem(
            category_id=data.category_id, name=data.name, price=data.price,
            description=data.description, image_url=data.image_url, display_order=next_order
        )
        db.add(item)
        await db.commit()
        await db.refresh(item)
        return item

    @staticmethod
    async def update_menu(db: AsyncSession, menu_id: int, data: MenuItemUpdate) -> MenuItem:
        item = await MenuService.get_menu(db, menu_id)
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(item, field, value)
        await db.commit()
        await db.refresh(item)
        return item

    @staticmethod
    async def delete_menu(db: AsyncSession, menu_id: int) -> None:
        item = await MenuService.get_menu(db, menu_id)
        item.is_active = False  # Soft delete
        await db.commit()

    @staticmethod
    async def update_display_order(db: AsyncSession, updates: list[MenuOrderUpdate]) -> None:
        for update in updates:
            result = await db.execute(select(MenuItem).where(MenuItem.id == update.id))
            item = result.scalar_one_or_none()
            if item:
                item.display_order = update.display_order
        await db.commit()

    @staticmethod
    async def get_categories(db: AsyncSession, store_id: int) -> list[Category]:
        result = await db.execute(
            select(Category).where(Category.store_id == store_id).order_by(Category.display_order)
        )
        return list(result.scalars().all())

    @staticmethod
    async def create_category(db: AsyncSession, store_id: int, data: CategoryCreate) -> Category:
        # Check duplicate
        existing = await db.execute(
            select(Category).where(Category.store_id == store_id, Category.name == data.name)
        )
        if existing.scalar_one_or_none():
            raise HTTPException(status_code=409, detail="Category already exists")

        max_order = await db.execute(
            select(func.coalesce(func.max(Category.display_order), 0)).where(Category.store_id == store_id)
        )
        next_order = max_order.scalar() + 1

        category = Category(store_id=store_id, name=data.name, display_order=next_order)
        db.add(category)
        await db.commit()
        await db.refresh(category)
        return category
