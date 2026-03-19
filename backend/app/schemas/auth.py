from __future__ import annotations

from pydantic import BaseModel, Field


class AdminLoginRequest(BaseModel):
    store_id: int
    username: str
    password: str


class TableLoginRequest(BaseModel):
    store_id: int = Field(gt=0)
    table_number: int = Field(gt=0)
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TableTokenResponse(TokenResponse):
    table_id: int
    session_id: int


class TokenPayload(BaseModel):
    store_id: int
    role: str
    table_id: int | None = None
    session_id: int | None = None
    exp: int
