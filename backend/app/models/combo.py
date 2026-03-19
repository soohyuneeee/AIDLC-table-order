from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base


class SecretCombo(Base):
    __tablename__ = "secret_combos"

    id = Column(Integer, primary_key=True, autoincrement=True)
    store_id = Column(Integer, ForeignKey("stores.id"), nullable=False)
    name = Column(String(100), nullable=False)
    bonus_menu_item_id = Column(Integer, ForeignKey("menu_items.id"), nullable=True)
    bonus_price = Column(Integer, nullable=False, default=0)
    is_active = Column(Boolean, nullable=False, default=True)

    store = relationship("Store")
    bonus_item = relationship("MenuItem")
    required_items = relationship("SecretComboItem", back_populates="combo", cascade="all, delete-orphan")


class SecretComboItem(Base):
    __tablename__ = "secret_combo_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    combo_id = Column(Integer, ForeignKey("secret_combos.id", ondelete="CASCADE"), nullable=False)
    menu_item_id = Column(Integer, ForeignKey("menu_items.id"), nullable=False)

    combo = relationship("SecretCombo", back_populates="required_items")
    menu_item = relationship("MenuItem")
