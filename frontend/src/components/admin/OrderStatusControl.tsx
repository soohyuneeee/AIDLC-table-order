import React, { useState } from 'react';
import api from '../../services/api';
import { Order } from '../../types';

interface Props {
  order: Order;
  onStatusChange: () => void;
}

const statusFlow = ['pending', 'preparing', 'completed'] as const;
const statusLabels: Record<string, string> = { pending: '대기', preparing: '준비중', completed: '완료' };

const OrderStatusControl: React.FC<Props> = ({ order, onStatusChange }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const currentIdx = statusFlow.indexOf(order.status as any);

  const handleNext = async () => {
    if (currentIdx >= statusFlow.length - 1) return;
    const nextStatus = statusFlow[currentIdx + 1];
    setIsUpdating(true);
    try {
      await api.put(`/orders/${order.id}/status`, { status: nextStatus });
      onStatusChange();
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="status-control" data-testid={`status-control-${order.id}`}>
      {statusFlow.map((s, idx) => (
        <button
          key={s}
          className={`status-btn ${order.status === s ? 'active' : ''} ${idx <= currentIdx ? 'done' : ''}`}
          disabled={true}
          data-testid={`status-btn-${order.id}-${s}`}
        >
          {statusLabels[s]}
        </button>
      ))}
      {currentIdx < statusFlow.length - 1 && (
        <button className="btn-next-status" onClick={handleNext} disabled={isUpdating} data-testid={`status-next-${order.id}`}>
          → {statusLabels[statusFlow[currentIdx + 1]]}
        </button>
      )}
    </div>
  );
};

export default OrderStatusControl;
