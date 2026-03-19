import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { TableInfo, TableSummary } from '../../types';
import PastOrderHistory from './PastOrderHistory';
import ConfirmDialog from '../shared/ConfirmDialog';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/admin.css';

const TableManagement: React.FC = () => {
  const [tables, setTables] = useState<(TableInfo & { summary?: TableSummary })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState<{ type: string; tableId: number } | null>(null);
  const [historyTableId, setHistoryTableId] = useState<number | null>(null);
  const { isAuthenticated, user } = useAuth();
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
          } catch { return { ...t }; }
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

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tables', { table_number: Number(newTableNumber), password: newPassword });
      setShowAddForm(false);
      setNewTableNumber('');
      setNewPassword('');
      fetchTables();
    } catch (err: any) {
      setError(err.response?.data?.detail || '테이블 추가에 실패했습니다.');
    }
  };

  const handleCompleteSession = async (tableId: number) => {
    try {
      await api.post(`/tables/${tableId}/complete`);
      fetchTables();
    } catch (err: any) {
      console.error('Failed to complete session:', err);
    }
    setConfirmAction(null);
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="table-management" data-testid="table-management">
      <header className="admin-header">
        <button onClick={() => navigate('/admin/dashboard')} data-testid="table-mgmt-back">← 대시보드</button>
        <h1>테이블 관리</h1>
        <button onClick={() => setShowAddForm(!showAddForm)} data-testid="table-add-toggle">+ 테이블 추가</button>
      </header>
      {showAddForm && (
        <form className="add-table-form" onSubmit={handleAddTable} data-testid="add-table-form">
          <input type="number" placeholder="테이블 번호" value={newTableNumber} onChange={e => setNewTableNumber(e.target.value)} required data-testid="add-table-number" />
          <input type="password" placeholder="비밀번호 (4자 이상)" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={4} data-testid="add-table-password" />
          {error && <p className="error-text">{error}</p>}
          <button type="submit" data-testid="add-table-submit">추가</button>
        </form>
      )}
      <div className="table-list">
        {tables.map(table => (
          <div key={table.id} className="table-mgmt-card" data-testid={`table-mgmt-${table.id}`}>
            <div className="table-mgmt-info">
              <strong>테이블 {table.table_number}</strong>
              {table.summary?.session_id && (
                <span>주문 {table.summary.order_count}건 / {table.summary.total_amount.toLocaleString()}원</span>
              )}
            </div>
            <div className="table-mgmt-actions">
              <button onClick={() => setHistoryTableId(table.id)} data-testid={`table-history-${table.id}`}>이력</button>
              {table.summary?.session_id && (
                <button className="btn-complete" onClick={() => setConfirmAction({ type: 'complete', tableId: table.id })} data-testid={`table-complete-${table.id}`}>정산</button>
              )}
            </div>
          </div>
        ))}
      </div>
      {confirmAction && (
        <ConfirmDialog title="세션 완료" message="이 테이블의 세션을 완료하시겠습니까?" onConfirm={() => handleCompleteSession(confirmAction.tableId)} onCancel={() => setConfirmAction(null)} confirmText="완료" />
      )}
      {historyTableId && (
        <PastOrderHistory tableId={historyTableId} onClose={() => setHistoryTableId(null)} />
      )}
    </div>
  );
};

export default TableManagement;
