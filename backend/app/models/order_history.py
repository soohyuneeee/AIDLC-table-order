from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class OrderHistory(Base):
    __tablename__ = "order_histories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    table_id = Column(Integer, ForeignKey("table_info.id"), nullable=False)
    session_id = Column(Integer, nullable=False)
    order_number = Column(String(20), nullable=False)
    status = Column(String(20), nullable=False)
    total_amount = Column(Integer, nullable=False)
    created_at = Column(DateTime, nullable=False)
    archived_at = Column(DateTime, nullable=False, server_default=func.now())

    table = relationship("TableInfo", back_populates="order_histories")
    items = relationship("OrderHistoryItem", back_populates="order_history", cascade="all, delete-orphan")


class OrderHistoryItem(Base):
    __tablename__ = "order_history_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    order_history_id = Column(Integer, ForeignKey("order_histories.id", ondelete="CASCADE"), nullable=False)
    menu_name = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Integer, nullable=False)

    order_history = relationship("OrderHistory", back_populates="items")
