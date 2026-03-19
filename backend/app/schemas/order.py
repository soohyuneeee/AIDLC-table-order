from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int = Field(ge=1)
    override_price: int | None = None


class OrderCreate(BaseModel):
    table_id: int
    session_id: int
    items: list[OrderItemCreate] = Field(min_length=1)


class OrderStatusUpdate(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        allowed = {"pending", "preparing", "completed"}
        if v not in allowed:
            raise ValueError(f"status must be one of {allowed}")
        return v


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    menu_item_id: int | None
    menu_name: str
    quantity: int
    unit_price: int


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    table_id: int
    session_id: int
    order_number: str
    status: str
    total_amount: int
    created_at: datetime
    items: list[OrderItemResponse] = []


class OrderHistoryItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    menu_name: str
    quantity: int
    unit_price: int


class OrderHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    table_id: int
    session_id: int
    order_number: str
    status: str
    total_amount: int
    created_at: datetime
    archived_at: datetime
    items: list[OrderHistoryItemResponse] = []
