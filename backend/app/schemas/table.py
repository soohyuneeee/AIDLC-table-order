from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class TableCreate(BaseModel):
    table_number: int = Field(gt=0)
    password: str = Field(min_length=4)


class TableInfoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    store_id: int
    table_number: int
    created_at: datetime


class TableSummaryResponse(BaseModel):
    table_id: int
    total_amount: int
    order_count: int
    session_id: int | None = None
