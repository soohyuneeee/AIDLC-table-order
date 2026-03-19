import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import api from '../../services/api';
import OrderSuccess from './OrderSuccess';

interface Props {
  onCancel: () => void;
  onClose: () => void;
}

const OrderConfirmation: React.FC<Props> = ({ onCancel, onClose }) => {
  const { items, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    if (!user) return;
    setIsSubmitting(true);
    setError('');
    try {
      const res = await api.post('/orders', {
        table_id: user.table_id,
        session_id: user.session_id,
        items: items.map(i => ({
          menu_item_id: i.menuItemId,
          quantity: i.quantity,
          ...(i.name.startsWith('[콤보]') ? { override_price: i.price } : {}),
        })),
      });
      setOrderNumber(res.data.order_number);
      clearCart();
    } catch (err: any) {
      setError(err.response?.data?.detail || '주문에 실패했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderNumber) {
    return <OrderSuccess orderNumber={orderNumber} onClose={onClose} />;
  }

  return (
    <div className="confirm-overlay" data-testid="order-confirmation">
      <div className="confirm-dialog">
        <h3>주문 확인</h3>
        <div className="order-review">
          {items.map(item => (
            <div key={item.menuItemId} className="review-item">
              <span>{item.name} x {item.quantity}</span>
              <span>{(item.price * item.quantity).toLocaleString()}원</span>
            </div>
          ))}
          <div className="review-total">
            <strong>합계</strong>
            <strong>{totalAmount.toLocaleString()}원</strong>
          </div>
        </div>
        {error && <p className="error-text">{error}</p>}
        <div className="confirm-actions">
          <button className="btn-cancel" onClick={onCancel} disabled={isSubmitting} data-testid="order-cancel-button">취소</button>
          <button className="btn-confirm" onClick={handleConfirm} disabled={isSubmitting} data-testid="order-confirm-button">
            {isSubmitting ? '주문 중...' : '주문하기'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
