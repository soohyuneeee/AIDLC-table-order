import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { SSEProvider, useSSE } from '../../contexts/SSEContext';
import api from '../../services/api';
import { Order } from '../../types';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/customer.css';

const statusLabels: Record<string, string> = {
  pending: '대기중',
  preparing: '준비중',
  completed: '완료',
};

const statusColors: Record<string, string> = {
  pending: 'status-pending',
  preparing: 'status-preparing',
  completed: 'status-completed',
};

const OrderHistoryContent: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();
  const { subscribe, unsubscribe } = useSSE();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'table') {
      navigate('/customer/login');
    }
  }, [isAuthenticated, user, navigate]);

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get(`/orders/table/${user.table_id}`, {
        params: { session_id: user.session_id },
      });
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    const handleStatusChange = (data: any) => {
      setOrders(prev => prev.map(o => o.id === data.order_id ? { ...o, status: data.new_status } : o));
    };
    const handleDeleted = (data: any) => {
      setOrders(prev => prev.filter(o => o.id !== data.order_id));
    };
    subscribe('order_status_changed', handleStatusChange);
    subscribe('order_deleted', handleDeleted);
    return () => {
      unsubscribe('order_status_changed', handleStatusChange);
      unsubscribe('order_deleted', handleDeleted);
    };
  }, [subscribe, unsubscribe]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="order-history" data-testid="order-history">
      <header className="order-header">
        <button onClick={() => navigate('/customer/menu')} data-testid="order-back-button">← 메뉴</button>
        <h1>주문 내역</h1>
      </header>
      {orders.length === 0 ? (
        <p className="empty-text">주문 내역이 없습니다.</p>
      ) : (
        <div className="order-list">
          {orders.map(order => (
            <div key={order.id} className="order-card" data-testid={`order-card-${order.id}`}>
              <div className="order-card-header">
                <span className="order-number">{order.order_number}</span>
                <span className={`status-badge ${statusColors[order.status]}`}>{statusLabels[order.status]}</span>
              </div>
              <div className="order-items">
                {order.items.map(item => (
                  <div key={item.id} className="order-item-row">
                    <span>{item.menu_name} x {item.quantity}</span>
                    <span>{(item.unit_price * item.quantity).toLocaleString()}원</span>
                  </div>
                ))}
              </div>
              <div className="order-card-footer">
                <span className="order-total">합계: {order.total_amount.toLocaleString()}원</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const OrderHistory: React.FC = () => {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <SSEProvider url={`/sse/table/${user.table_id}`}>
      <OrderHistoryContent />
    </SSEProvider>
  );
};

export default OrderHistory;
