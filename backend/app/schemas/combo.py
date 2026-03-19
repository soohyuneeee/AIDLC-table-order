from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field


class SecretComboCreate(BaseModel):
    name: str = Field(max_length=100)
    required_menu_item_ids: list[int] = Field(min_length=2)
    bonus_menu_item_id: int
    bonus_price: int = Field(ge=0)


class SecretComboUpdate(BaseModel):
    name: str | None = None
    required_menu_item_ids: list[int] | None = None
    bonus_menu_item_id: int | None = None
    bonus_price: int | None = None


class SecretComboItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    menu_item_id: int


class BonusItemInfo(BaseModel):
    id: int
    name: str
    price: int
    image_url: str | None = None


class SecretComboResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    store_id: int
    name: str
    bonus_menu_item_id: int | None
    bonus_price: int
    is_active: bool
    required_items: list[SecretComboItemResponse] = []


class CartCheckRequest(BaseModel):
    menu_item_ids: list[int]


class MatchedCombo(BaseModel):
    combo_id: int
    combo_name: str
    bonus_item: BonusItemInfo
    bonus_price: int


class ComboCheckResponse(BaseModel):
    matched_combos: list[MatchedCombo] = []
