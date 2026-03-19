import asyncio
from sqlalchemy import select
from app.database import engine, async_session, Base
from app.models.store import Store
from app.config import settings
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12)


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as db:
        # Check if store already exists
        result = await db.execute(select(Store).where(Store.username == settings.SEED_ADMIN_USERNAME))
        existing = result.scalar_one_or_none()
        if existing:
            print(f"Store already exists: {existing.name} (id={existing.id})")
            return

        store = Store(
            name=settings.SEED_STORE_NAME,
            username=settings.SEED_ADMIN_USERNAME,
            password_hash=pwd_context.hash(settings.SEED_ADMIN_PASSWORD),
        )
        db.add(store)
        await db.commit()
        await db.refresh(store)
        print(f"Created store: {store.name} (id={store.id})")
        print(f"Admin username: {settings.SEED_ADMIN_USERNAME}")


if __name__ == "__main__":
    # Import all models so Base.metadata knows about them
    import app.models  # noqa: F401
    asyncio.run(seed())
