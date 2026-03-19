from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database import Base


class Category(Base):
    __tablename__ = "categories"

    __table_args__ = (
        UniqueConstraint("store_id", "name", name="uq_store_category_name"),
    )

    id = Column(Integer, primary_key=True, autoincrement=True)
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=False)
    name = Column(String(50), nullable=False)
    display_order = Column(Integer, nullable=False, default=0)

    store = relationship("Store", back_populates="categories")
    menu_items = relationship("MenuItem", back_populates="category")
