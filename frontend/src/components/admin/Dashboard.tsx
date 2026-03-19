import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { SSEProvider, useSSE } from '../../contexts/SSEContext';
import api from '../../services/api';
import { TableInfo, TableSummary } from '../../types';
import TableCard from './TableCard';
import OrderDetail from './OrderDetail';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/admin.css';

const DashboardContent: React.FC = () => {
  const [tables, setTables] = useState<(TableInfo & { summary?: TableSummary })[]>([]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [highlightedTables, setHighlightedTables] = useState<Set<number>>(new Set());
  const { user, isAuthenticated, logout } = useAuth();
  const { subscribe, unsubscribe } = useSSE();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') navigate('/admin/login');
  }, [isAuthenticated, user, navigate]);

  const fetchTables = useCallback(async () => {
    try {
      const res = await api.get('/tables');
      const tablesData: TableInfo[] = res.data;
      const withSummary = await Promise.all(
        tablesData.map(async (t) => {
          try {
            const sumRes = await api.get(`/tables/${t.id}/summary`);
            return { ...t, summary: sumRes.data };
          } catch {
            return { ...t, summary: undefined };
          }
        })
      );
      setTables(withSummary);
    } catch (err) {
      console.error('Failed to fetch tables:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchTables(); }, [fetchTables]);

  useEffect(() => {
    const handleNewOrder = (data: any) => {
      setHighlightedTables(prev => new Set(prev).add(data.table_id));
      setTimeout(() => {
        setHighlightedTables(prev => {
          const next = new Set(prev);
          next.delete(data.table_id);
          return next;
        });
      }, 10000);
      fetchTables();
    };
    const handleStatusChange = () => fetchTables();
    const handleDeleted = () => fetchTables();
    subscribe('new_order', handleNewOrder);
    subscribe('order_status_changed', handleStatusChange);
    subscribe('order_deleted', handleDeleted);
    return () => {
      unsubscribe('new_order', handleNewOrder);
      unsubscribe('order_status_changed', handleStatusChange);
      unsubscribe('order_deleted', handleDeleted);
    };
  }, [subscribe, unsubscribe, fetchTables]);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="admin-dashboard" data-testid="admin-dashboard">
      <header className="admin-header">
        <h1>대시보드</h1>
        <nav>
          <button onClick={() => navigate('/admin/tables')} data-testid="nav-tables-button">테이블 관리</button>
          <button onClick={() => navigate('/admin/menus')} data-testid="nav-menus-button">메뉴 관리</button>
          <button onClick={() => navigate('/admin/music')} data-testid="nav-music-button">음악 플레이어</button>
          <button onClick={() => navigate('/admin/combos')} data-testid="nav-combos-button">콤보 관리</button>
          <button onClick={() => { logout(); navigate('/admin/login'); }} data-testid="nav-logout-button">로그아웃</button>
        </nav>
      </header>
      <div className="table-grid">
        {tables.map(table => (
          <TableCard
            key={table.id}
            table={table}
            summary={table.summary}
            isHighlighted={highlightedTables.has(table.id)}
            onClick={() => setSelectedTable(table.id)}
          />
        ))}
      </div>
      {selectedTable && (
        <OrderDetail
          tableId={selectedTable}
          onClose={() => { setSelectedTable(null); fetchTables(); }}
        />
      )}
    </div>
  );
};

const Dashboard: React.FC = () => (
  <SSEProvider url="/sse/orders">
    <DashboardContent />
  </SSEProvider>
);

export default Dashboard;
