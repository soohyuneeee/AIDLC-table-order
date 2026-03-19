import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import '../../styles/customer.css';

const LoginSetup: React.FC = () => {
  const [storeId, setStoreId] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user?.role === 'table') {
      navigate('/customer/menu');
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const res = await api.post('/auth/table/login', {
        store_id: Number(storeId),
        table_number: Number(tableNumber),
        password,
      });
      login(res.data.access_token, {
        store_id: Number(storeId),
        role: 'table',
        table_id: res.data.table_id,
        session_id: res.data.session_id,
      });
      navigate('/customer/menu');
    } catch (err: any) {
      setError(err.response?.data?.detail || '로그인에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="customer-login" data-testid="customer-login">
      <h1>테이블 오더</h1>
      <form onSubmit={handleSubmit}>
        <input type="number" placeholder="매장 번호" value={storeId} onChange={e => setStoreId(e.target.value)} required data-testid="login-store-id" />
        <input type="number" placeholder="테이블 번호" value={tableNumber} onChange={e => setTableNumber(e.target.value)} required data-testid="login-table-number" />
        <input type="password" placeholder="비밀번호" value={password} onChange={e => setPassword(e.target.value)} required data-testid="login-password" />
        {error && <p className="error-text">{error}</p>}
        <button type="submit" disabled={isLoading} data-testid="login-submit-button">
          {isLoading ? '로그인 중...' : '로그인'}
        </button>
      </form>
    </div>
  );
};

export default LoginSetup;
