import React from 'react';
import { useCart } from '../../contexts/CartContext';
import { MenuItem } from '../../types';

interface Props {
  menuItem: MenuItem;
  salesCount: number;
}

const MenuCard: React.FC<Props> = ({ menuItem, salesCount }) => {
  const { addItem } = useCart();

  const handleAdd = () => {
    addItem({ menuItemId: menuItem.id, name: menuItem.name, price: menuItem.price });
  };

  return (
    <div className="menu-card" data-testid={`menu-card-${menuItem.id}`}>
      {menuItem.image_url && (
        <img src={menuItem.image_url} alt={menuItem.name} className="menu-card-image" />
      )}
      <div className="menu-card-info">
        <h3>{menuItem.name}</h3>
        {menuItem.description && <p className="menu-desc">{menuItem.description}</p>}
        <span className="menu-price">{menuItem.price.toLocaleString()}원</span>
        <span className="menu-sales">
          {salesCount > 0 ? `오늘 ${salesCount}건 주문` : '오늘의 첫 주문을 해보세요!'}
        </span>
      </div>
      <button className="btn-add" onClick={handleAdd} data-testid={`menu-add-${menuItem.id}`}>
        담기
      </button>
    </div>
  );
};

export default MenuCard;
