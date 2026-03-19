from __future__ import annotations

from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from app.utils.auth_deps import require_admin, require_table
from app.utils.jwt_manager import verify_token
from app.services.sse_service import sse_service

router = APIRouter()


def get_user_from_token(token: str | None = Query(None)):
    if not token:
        raise HTTPException(status_code=401, detail="Token required")
    try:
        return verify_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")


@router.get("/orders")
async def stream_orders(current_user: dict = Depends(get_user_from_token)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return StreamingResponse(
        sse_service.subscribe_orders(current_user["store_id"]),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no"}
    )


@router.get("/table/{table_id}")
async def stream_table(table_id: int, current_user: dict = Depends(get_user_from_token)):
    if current_user.get("role") != "table":
        raise HTTPException(status_code=403, detail="Table only")
    return StreamingResponse(
        sse_service.subscribe_table(table_id),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "Connection": "keep-alive", "X-Accel-Buffering": "no"}
    )
