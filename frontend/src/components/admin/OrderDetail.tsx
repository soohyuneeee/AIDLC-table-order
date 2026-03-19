import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Order } from '../../types';
import OrderStatusControl from './OrderStatusControl';
import ConfirmDialog from '../shared/ConfirmDialog';
import LoadingSpinner from '../shared/LoadingSpinner';

interface Props {
  tableId: number;
  onClose: () => void;
}

const OrderDetail: React.FC<Props> = ({ tableId, onClose }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: string; id?: number } | null>(null);
  const { user } = useAuth();

  const fetchOrders = useCallback(async () => {
    try {
      const sumRes = await api.get(`/tables/${tableId}/summary`);
      const sid = sumRes.data.session_id;
      setSessionId(sid);
      if (sid) {
        const res = await api.get(`/orders/table/${tableId}`, { params: { session_id: sid } });
        setOrders(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setIsLoading(false);
    }
  }, [tableId]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleDeleteOrder = async (orderId: number) => {
    try {
      await api.delete(`/orders/${orderId}`);
      fetchOrders();
    } catch (err) {
      console.error('Failed to delete order:', err);
    }
    setConfirmAction(null);
  };

  const handleCompleteSession = async () => {
    try {
      await api.post(`/tables/${tableId}/complete`);
      onClose();
    } catch (err) {
      console.error('Failed to complete session:', err);
    }
    setConfirmAction(null);
  };

  if (isLoading) return <div className="order-detail-overlay"><LoadingSpinner /></div>;

  return (
    <div className="order-detail-overlay" onClick={onClose} data-testid="order-detail">
      <div className="order-detail-panel" onClick={e => e.stopPropagation()}>
        <div className="detail-header">
          <h2>테이블 주문 상세</h2>
          <button className="btn-close" onClick={onClose} data-testid="order-detail-close">&times;</button>
        </div>
        {orders.length === 0 ? (
          <p className="empty-text">주문이 없습니다.</p>
        ) : (
          <div className="detail-orders">
            {orders.map(order => (
              <div key={order.id} className="detail-order-card" data-testid={`detail-order-${order.id}`}>
                <div className="detail-order-header">
                  <span>{order.order_number}</span>
                  <span>{new Date(order.created_at).toLocaleTimeString('ko-KR')}</span>
                </div>
                <div className="detail-order-items">
                  {order.items.map(item => (
                    <div key={item.id}>{item.menu_name} x {item.quantity} = {(item.unit_price * item.quantity).toLocaleString()}원</div>
                  ))}
                </div>
                <div className="detail-order-footer">
                  <span>합계: {order.total_amount.toLocaleString()}원</span>
                  <OrderStatusControl order={order} onStatusChange={fetchOrders} />
                  <button className="btn-delete" onClick={() => setConfirmAction({ type: 'delete', id: order.id })} data-testid={`delete-order-${order.id}`}>삭제</button>
                </div>
              </div>
            ))}
          </div>
        )}
        {sessionId && orders.length > 0 && (
          <button className="btn-complete-session" onClick={() => setConfirmAction({ type: 'complete' })} data-testid="complete-session-button">
            세션 완료 (정산)
          </button>
        )}
      </div>
      {confirmAction?.type === 'delete' && (
        <ConfirmDialog title="주문 삭제" message="이 주문을 삭제하시겠습니까?" onConfirm={() => handleDeleteOrder(confirmAction.id!)} onCancel={() => setConfirmAction(null)} confirmText="삭제" />
      )}
      {confirmAction?.type === 'complete' && (
        <ConfirmDialog title="세션 완료" message="이 테이블의 세션을 완료하시겠습니까? 모든 주문이 아카이브됩니다." onConfirm={handleCompleteSession} onCancel={() => setConfirmAction(null)} confirmText="완료" />
      )}
    </div>
  );
};

export default OrderDetail;
