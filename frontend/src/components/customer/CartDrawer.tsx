import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import api from '../../services/api';
import CartItem from './CartItem';
import OrderConfirmation from './OrderConfirmation';
import SecretComboReveal from './SecretComboReveal';

interface MatchedCombo {
  combo_id: number;
  combo_name: string;
  bonus_item: { id: number; name: string; price: number; image_url: string | null };
  bonus_price: number;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

// Keep dismissed combos across open/close cycles
const dismissedComboIds = new Set<number>();

const CartDrawer: React.FC<Props> = ({ isOpen, onClose }) => {
  const { items, totalAmount, addItem } = useCart();
  const [showConfirm, setShowConfirm] = useState(false);
  const [matchedCombo, setMatchedCombo] = useState<MatchedCombo | null>(null);
  const { user } = useAuth();
  const prevItemsRef = useRef('');

  useEffect(() => {
    if (!isOpen) return;
    const itemsKey = items.map(i => i.menuItemId).sort().join(',');
    if (itemsKey === prevItemsRef.current || items.length === 0) return;
    prevItemsRef.current = itemsKey;

    const checkCombos = async () => {
      try {
        const res = await api.post('/combos/check', {
          menu_item_ids: items.map(i => i.menuItemId),
        });
        const combos: MatchedCombo[] = res.data.matched_combos || [];
        const undismissed = combos.find(c => !dismissedComboIds.has(c.combo_id));
        if (undismissed) {
          setMatchedCombo(undismissed);
        }
      } catch {}
    };

    checkCombos();
  }, [items, isOpen]);

  if (!isOpen) return null;

  const handleAddBonus = (menuItemId: number, name: string, price: number) => {
    addItem({ menuItemId, name: `[콤보] ${name}`, price });
    if (matchedCombo) dismissedComboIds.add(matchedCombo.combo_id);
    setMatchedCombo(null);
  };

  const handleDismissCombo = () => {
    if (matchedCombo) dismissedComboIds.add(matchedCombo.combo_id);
    setMatchedCombo(null);
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    // Only close if clicking the overlay itself, not children
    if (e.target === e.currentTarget && !matchedCombo) {
      onClose();
    }
  };

  return (
    <div className="cart-overlay" onClick={handleOverlayClick} data-testid="cart-drawer">
      <div className="cart-drawer" onClick={e => e.stopPropagation()}>
        <div className="cart-header">
          <h2>장바구니</h2>
          <button className="btn-close" onClick={onClose} data-testid="cart-close-button">&times;</button>
        </div>
        {items.length === 0 ? (
          <p className="cart-empty">장바구니가 비어있습니다.</p>
        ) : (
          <>
            <div className="cart-items">
              {items.map(item => (
                <CartItem key={item.menuItemId} item={item} />
              ))}
            </div>
            <div className="cart-footer">
              <div className="cart-total">
                <span>합계</span>
                <span>{totalAmount.toLocaleString()}원</span>
              </div>
              <button className="btn-order" onClick={() => setShowConfirm(true)} data-testid="cart-order-button">
                주문하기
              </button>
            </div>
          </>
        )}
      </div>
      {matchedCombo && (
        <SecretComboReveal
          combo={matchedCombo}
          onAdd={handleAddBonus}
          onDismiss={handleDismissCombo}
        />
      )}
      {showConfirm && user && (
        <OrderConfirmation onCancel={() => setShowConfirm(false)} onClose={onClose} />
      )}
    </div>
  );
};

export default CartDrawer;
