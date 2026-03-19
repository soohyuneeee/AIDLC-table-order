from passlib.context import CryptContext
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.store import Store
from app.models.table import TableInfo, TableSession
from app.utils.jwt_manager import create_access_token
from app.utils.rate_limiter import rate_limiter
from app.schemas.auth import AdminLoginRequest, TableLoginRequest, TokenResponse, TableTokenResponse

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12)

class AuthService:
    @staticmethod
    async def admin_login(db: AsyncSession, req: AdminLoginRequest) -> TokenResponse:
        key = f"login:{req.store_id}:{req.username}"
        if not rate_limiter.check_rate_limit(key):
            raise HTTPException(status_code=429, detail="Too many login attempts. Please try again later.")
        rate_limiter.record_attempt(key)

        result = await db.execute(select(Store).where(Store.id == req.store_id))
        store = result.scalar_one_or_none()
        if not store or store.username != req.username:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        if not pwd_context.verify(req.password, store.password_hash):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        token = create_access_token({"store_id": store.id, "role": "admin"})
        return TokenResponse(access_token=token)

    @staticmethod
    async def table_login(db: AsyncSession, req: TableLoginRequest) -> TableTokenResponse:
        key = f"login:{req.store_id}:{req.table_number}"
        if not rate_limiter.check_rate_limit(key):
            raise HTTPException(status_code=429, detail="Too many login attempts. Please try again later.")
        rate_limiter.record_attempt(key)

        result = await db.execute(
            select(TableInfo).where(TableInfo.store_id == req.store_id, TableInfo.table_number == req.table_number)
        )
        table = result.scalar_one_or_none()
        if not table:
            raise HTTPException(status_code=404, detail="Table not found")
        if not pwd_context.verify(req.password, table.password_hash):
            raise HTTPException(status_code=401, detail="Invalid credentials")

        # Find or create active session
        session_result = await db.execute(
            select(TableSession).where(TableSession.table_id == table.id, TableSession.is_active == True)
        )
        session = session_result.scalar_one_or_none()
        if not session:
            session = TableSession(table_id=table.id)
            db.add(session)
            await db.commit()
            await db.refresh(session)

        token = create_access_token({
            "store_id": req.store_id, "table_id": table.id,
            "session_id": session.id, "role": "table"
        })
        return TableTokenResponse(access_token=token, table_id=table.id, session_id=session.id)

    @staticmethod
    def hash_password(password: str) -> str:
        return pwd_context.hash(password)

    @staticmethod
    def verify_password(plain: str, hashed: str) -> bool:
        return pwd_context.verify(plain, hashed)
