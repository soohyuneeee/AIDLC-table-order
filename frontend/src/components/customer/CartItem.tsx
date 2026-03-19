import React from 'react';
import { useCart } from '../../contexts/CartContext';
import { CartItem as CartItemType } from '../../types';

interface Props {
  item: CartItemType;
}

const CartItem: React.FC<Props> = ({ item }) => {
  const { updateQuantity, removeItem } = useCart();

  return (
    <div className="cart-item" data-testid={`cart-item-${item.menuItemId}`}>
      <div className="cart-item-info">
        <span className="cart-item-name">{item.name}</span>
        <span className="cart-item-price">{(item.price * item.quantity).toLocaleString()}원</span>
      </div>
      <div className="cart-item-controls">
        <button onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)} data-testid={`cart-minus-${item.menuItemId}`}>-</button>
        <span>{item.quantity}</span>
        <button onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)} data-testid={`cart-plus-${item.menuItemId}`}>+</button>
        <button className="btn-remove" onClick={() => removeItem(item.menuItemId)} data-testid={`cart-remove-${item.menuItemId}`}>✕</button>
      </div>
    </div>
  );
};

export default CartItem;
