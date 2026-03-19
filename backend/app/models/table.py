from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class TableInfo(Base):
    __tablename__ = "table_info"

    __table_args__ = (
        UniqueConstraint("store_id", "table_number", name="uq_store_table_number"),
    )

    id = Column(Integer, primary_key=True, autoincrement=True)
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=False)
    table_number = Column(Integer, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, server_default=func.now())

    store = relationship("Store", back_populates="tables")
    sessions = relationship("TableSession", back_populates="table")
    orders = relationship("Order", back_populates="table")
    order_histories = relationship("OrderHistory", back_populates="table")


class TableSession(Base):
    __tablename__ = "table_sessions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    table_id = Column(Integer, ForeignKey("table_info.id"), nullable=False)
    is_active = Column(Boolean, nullable=False, default=True)
    started_at = Column(DateTime, nullable=False, server_default=func.now())
    completed_at = Column(DateTime, nullable=True)

    table = relationship("TableInfo", back_populates="sessions")
    orders = relationship("Order", back_populates="session")
