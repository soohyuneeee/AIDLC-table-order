import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from app.database import Base
from app.models.store import Store
from app.models.table import TableInfo, TableSession
from app.models.category import Category
from app.models.menu_item import MenuItem
from app.models.order import Order, OrderItem
from app.models.order_history import OrderHistory, OrderHistoryItem
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=4)

TEST_DB_URL = "sqlite+aiosqlite:///:memory:"

@pytest_asyncio.fixture
async def db():
    engine = create_async_engine(TEST_DB_URL, echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with session_maker() as session:
        yield session

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()

@pytest_asyncio.fixture
async def store(db: AsyncSession):
    s = Store(name="Test Store", username="admin", password_hash=pwd_context.hash("admin123"))
    db.add(s)
    await db.commit()
    await db.refresh(s)
    return s

@pytest_asyncio.fixture
async def category(db: AsyncSession, store: Store):
    c = Category(store_id=store.id, name="Main", display_order=1)
    db.add(c)
    await db.commit()
    await db.refresh(c)
    return c

@pytest_asyncio.fixture
async def menu_item(db: AsyncSession, category: Category):
    m = MenuItem(category_id=category.id, name="Burger", price=10000, display_order=1)
    db.add(m)
    await db.commit()
    await db.refresh(m)
    return m

@pytest_asyncio.fixture
async def table_info(db: AsyncSession, store: Store):
    t = TableInfo(store_id=store.id, table_number=1, password_hash=pwd_context.hash("1234"))
    db.add(t)
    await db.commit()
    await db.refresh(t)
    return t

@pytest_asyncio.fixture
async def table_session(db: AsyncSession, table_info: TableInfo):
    s = TableSession(table_id=table_info.id, is_active=True)
    db.add(s)
    await db.commit()
    await db.refresh(s)
    return s
