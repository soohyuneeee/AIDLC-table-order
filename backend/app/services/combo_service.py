from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from sqlalchemy.orm import selectinload
from fastapi import HTTPException
from app.models.combo import SecretCombo, SecretComboItem
from app.models.menu_item import MenuItem
from app.schemas.combo import (
    SecretComboCreate, SecretComboUpdate, CartCheckRequest,
    MatchedCombo, BonusItemInfo, ComboCheckResponse
)


class ComboService:
    @staticmethod
    async def get_combos(db: AsyncSession, store_id: int) -> list[SecretCombo]:
        result = await db.execute(
            select(SecretCombo)
            .options(selectinload(SecretCombo.required_items))
            .where(SecretCombo.store_id == store_id)
        )
        return list(result.scalars().unique().all())

    @staticmethod
    async def create_combo(db: AsyncSession, store_id: int, data: SecretComboCreate) -> SecretCombo:
        combo = SecretCombo(
            store_id=store_id,
            name=data.name,
            bonus_menu_item_id=data.bonus_menu_item_id,
            bonus_price=data.bonus_price,
        )
        db.add(combo)
        await db.flush()

        for menu_id in data.required_menu_item_ids:
            db.add(SecretComboItem(combo_id=combo.id, menu_item_id=menu_id))

        await db.commit()
        await db.refresh(combo, ["required_items"])
        return combo

    @staticmethod
    async def update_combo(db: AsyncSession, combo_id: int, data: SecretComboUpdate) -> SecretCombo:
        result = await db.execute(
            select(SecretCombo).options(selectinload(SecretCombo.required_items)).where(SecretCombo.id == combo_id)
        )
        combo = result.scalar_one_or_none()
        if not combo:
            raise HTTPException(status_code=404, detail="Combo not found")

        if data.name is not None:
            combo.name = data.name
        if data.bonus_menu_item_id is not None:
            combo.bonus_menu_item_id = data.bonus_menu_item_id
        if data.bonus_price is not None:
            combo.bonus_price = data.bonus_price

        if data.required_menu_item_ids is not None:
            await db.execute(delete(SecretComboItem).where(SecretComboItem.combo_id == combo_id))
            for menu_id in data.required_menu_item_ids:
                db.add(SecretComboItem(combo_id=combo.id, menu_item_id=menu_id))

        await db.commit()
        await db.refresh(combo, ["required_items"])
        return combo

    @staticmethod
    async def delete_combo(db: AsyncSession, combo_id: int) -> None:
        result = await db.execute(select(SecretCombo).where(SecretCombo.id == combo_id))
        combo = result.scalar_one_or_none()
        if not combo:
            raise HTTPException(status_code=404, detail="Combo not found")
        await db.delete(combo)
        await db.commit()

    @staticmethod
    async def toggle_combo(db: AsyncSession, combo_id: int) -> SecretCombo:
        result = await db.execute(
            select(SecretCombo).options(selectinload(SecretCombo.required_items)).where(SecretCombo.id == combo_id)
        )
        combo = result.scalar_one_or_none()
        if not combo:
            raise HTTPException(status_code=404, detail="Combo not found")
        combo.is_active = not combo.is_active
        await db.commit()
        await db.refresh(combo, ["required_items"])
        return combo

    @staticmethod
    async def check_cart(db: AsyncSession, store_id: int, data: CartCheckRequest) -> ComboCheckResponse:
        cart_set = set(data.menu_item_ids)
        result = await db.execute(
            select(SecretCombo)
            .options(selectinload(SecretCombo.required_items))
            .where(SecretCombo.store_id == store_id, SecretCombo.is_active == True)
        )
        combos = result.scalars().unique().all()

        matched = []
        for combo in combos:
            required_ids = {item.menu_item_id for item in combo.required_items}
            if required_ids.issubset(cart_set):
                # Fetch bonus item info
                bonus_result = await db.execute(
                    select(MenuItem).where(MenuItem.id == combo.bonus_menu_item_id)
                )
                bonus_item = bonus_result.scalar_one_or_none()
                if bonus_item:
                    matched.append(MatchedCombo(
                        combo_id=combo.id,
                        combo_name=combo.name,
                        bonus_item=BonusItemInfo(
                            id=bonus_item.id,
                            name=bonus_item.name,
                            price=bonus_item.price,
                            image_url=bonus_item.image_url,
                        ),
                        bonus_price=combo.bonus_price,
                    ))

        return ComboCheckResponse(matched_combos=matched)
