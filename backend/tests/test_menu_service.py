import pytest
from app.services.menu_service import MenuService
from app.schemas.menu import MenuItemCreate, MenuItemUpdate, CategoryCreate

@pytest.mark.asyncio
async def test_create_menu_item(db, store, category):
    data = MenuItemCreate(name="Pizza", price=15000, category_id=category.id)
    item = await MenuService.create_menu(db, store.id, data)
    assert item.name == "Pizza"
    assert item.price == 15000
    assert item.is_active is True

@pytest.mark.asyncio
async def test_get_menus(db, store, menu_item):
    items = await MenuService.get_menus(db, store.id)
    assert len(items) >= 1

@pytest.mark.asyncio
async def test_update_menu_item(db, menu_item):
    data = MenuItemUpdate(price=12000)
    updated = await MenuService.update_menu(db, menu_item.id, data)
    assert updated.price == 12000
    assert updated.name == "Burger"  # unchanged

@pytest.mark.asyncio
async def test_soft_delete_menu(db, menu_item):
    await MenuService.delete_menu(db, menu_item.id)
    await db.refresh(menu_item)
    assert menu_item.is_active is False

@pytest.mark.asyncio
async def test_create_category(db, store):
    data = CategoryCreate(name="Drinks")
    cat = await MenuService.create_category(db, store.id, data)
    assert cat.name == "Drinks"
    assert cat.store_id == store.id

@pytest.mark.asyncio
async def test_duplicate_category(db, store, category):
    from fastapi import HTTPException
    data = CategoryCreate(name="Main")
    with pytest.raises(HTTPException) as exc_info:
        await MenuService.create_category(db, store.id, data)
    assert exc_info.value.status_code == 409

@pytest.mark.asyncio
async def test_create_menu_invalid_category(db, store):
    from fastapi import HTTPException
    data = MenuItemCreate(name="Pizza", price=15000, category_id=99999)
    with pytest.raises(HTTPException) as exc_info:
        await MenuService.create_menu(db, store.id, data)
    assert exc_info.value.status_code == 400
