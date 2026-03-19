import pytest
from unittest.mock import patch
from app.services.auth_service import AuthService, pwd_context
from app.schemas.auth import AdminLoginRequest, TableLoginRequest

@pytest.mark.asyncio
async def test_admin_login_success(db, store):
    req = AdminLoginRequest(store_id=store.id, username="admin", password="admin123")
    with patch("app.services.auth_service.rate_limiter") as mock_rl:
        mock_rl.check_rate_limit.return_value = True
        result = await AuthService.admin_login(db, req)
    assert result.access_token is not None
    assert result.token_type == "bearer"

@pytest.mark.asyncio
async def test_admin_login_wrong_password(db, store):
    from fastapi import HTTPException
    req = AdminLoginRequest(store_id=store.id, username="admin", password="wrong")
    with patch("app.services.auth_service.rate_limiter") as mock_rl:
        mock_rl.check_rate_limit.return_value = True
        with pytest.raises(HTTPException) as exc_info:
            await AuthService.admin_login(db, req)
    assert exc_info.value.status_code == 401

@pytest.mark.asyncio
async def test_admin_login_rate_limited(db, store):
    from fastapi import HTTPException
    req = AdminLoginRequest(store_id=store.id, username="admin", password="admin123")
    with patch("app.services.auth_service.rate_limiter") as mock_rl:
        mock_rl.check_rate_limit.return_value = False
        with pytest.raises(HTTPException) as exc_info:
            await AuthService.admin_login(db, req)
    assert exc_info.value.status_code == 429

@pytest.mark.asyncio
async def test_table_login_creates_session(db, table_info, store):
    req = TableLoginRequest(store_id=store.id, table_number=1, password="1234")
    with patch("app.services.auth_service.rate_limiter") as mock_rl:
        mock_rl.check_rate_limit.return_value = True
        result = await AuthService.table_login(db, req)
    assert result.access_token is not None
    assert result.table_id == table_info.id
    assert result.session_id is not None

@pytest.mark.asyncio
async def test_hash_password():
    hashed = AuthService.hash_password("test123")
    assert pwd_context.verify("test123", hashed)
