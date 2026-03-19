import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { OrderHistoryRecord } from '../../types';

interface Props {
  tableId: number;
  onClose: () => void;
}

const PastOrderHistory: React.FC<Props> = ({ tableId, onClose }) => {
  const [history, setHistory] = useState<OrderHistoryRecord[]>([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const params: any = {};
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;
      const res = await api.get(`/orders/history/${tableId}`, { params });
      setHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, [tableId]);

  return (
    <div className="confirm-overlay" data-testid="past-order-history">
      <div className="order-detail-panel">
        <div className="detail-header">
          <h2>과거 주문 이력</h2>
          <button className="btn-close" onClick={onClose} data-testid="history-close">&times;</button>
        </div>
        <div className="history-filters">
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} data-testid="history-date-from" />
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} data-testid="history-date-to" />
          <button onClick={fetchHistory} data-testid="history-search">검색</button>
        </div>
        {isLoading ? (
          <p>로딩 중...</p>
        ) : history.length === 0 ? (
          <p className="empty-text">이력이 없습니다.</p>
        ) : (
          <div className="history-list">
            {history.map(h => (
              <div key={h.id} className="history-card" data-testid={`history-${h.id}`}>
                <div className="history-header">
                  <span>{h.order_number}</span>
                  <span>{new Date(h.archived_at).toLocaleString('ko-KR')}</span>
                </div>
                <div className="history-items">
                  {h.items.map(item => (
                    <div key={item.id}>{item.menu_name} x {item.quantity}</div>
                  ))}
                </div>
                <div className="history-footer">합계: {h.total_amount.toLocaleString()}원</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PastOrderHistory;
