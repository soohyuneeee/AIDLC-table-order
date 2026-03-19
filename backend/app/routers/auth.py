from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.auth import AdminLoginRequest, TableLoginRequest, TokenResponse, TableTokenResponse
from app.services.auth_service import AuthService

router = APIRouter()

@router.post("/admin/login", response_model=TokenResponse)
async def admin_login(req: AdminLoginRequest, db: AsyncSession = Depends(get_db)):
    return await AuthService.admin_login(db, req)

@router.post("/table/login", response_model=TableTokenResponse)
async def table_login(req: TableLoginRequest, db: AsyncSession = Depends(get_db)):
    return await AuthService.table_login(db, req)
