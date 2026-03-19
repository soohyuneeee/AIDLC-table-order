from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class CategoryCreate(BaseModel):
    name: str = Field(max_length=50)


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    store_id: int
    name: str
    display_order: int


class MenuItemCreate(BaseModel):
    name: str = Field(max_length=100)
    price: int = Field(ge=0)
    category_id: int
    description: str | None = None
    image_url: str | None = None


class MenuItemUpdate(BaseModel):
    name: str | None = Field(default=None, max_length=100)
    price: int | None = Field(default=None, ge=0)
    category_id: int | None = None
    description: str | None = None
    image_url: str | None = None
    is_active: bool | None = None


class MenuItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    name: str
    price: int
    description: str | None
    image_url: str | None
    display_order: int
    is_active: bool
    created_at: datetime


class MenuOrderUpdate(BaseModel):
    id: int
    display_order: int
