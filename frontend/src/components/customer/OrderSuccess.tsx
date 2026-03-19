import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
  orderNumber: string;
  onClose: () => void;
}

const OrderSuccess: React.FC<Props> = ({ orderNumber, onClose }) => {
  const [countdown, setCountdown] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onClose();
          navigate('/customer/menu');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate, onClose]);

  return (
    <div className="confirm-overlay" data-testid="order-success">
      <div className="confirm-dialog success-dialog">
        <div className="success-icon">✓</div>
        <h2>주문 완료!</h2>
        <p className="order-number">주문번호: {orderNumber}</p>
        <p className="countdown">{countdown}초 후 메뉴로 돌아갑니다</p>
        <button onClick={() => { onClose(); navigate('/customer/menu'); }} data-testid="order-success-back-button">
          메뉴로 돌아가기
        </button>
      </div>
    </div>
  );
};

export default OrderSuccess;
