import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import '../../styles/admin.css';

const AdminLogin: React.FC = () => {
  const [storeId, setStoreId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      navigate('/admin/dashboard');
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const res = await api.post('/auth/admin/login', {
        store_id: Number(storeId),
        username,
        password,
      });
      login(res.data.access_token, { store_id: Number(storeId), role: 'admin' });
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || '로그인에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="admin-login" data-testid="admin-login">
      <h1>관리자 로그인</h1>
      <form onSubmit={handleSubmit}>
        <input type="number" placeholder="매장 ID" value={storeId} onChange={e => setStoreId(e.target.value)} required data-testid="admin-login-store-id" />
        <input type="text" placeholder="아이디" value={username} onChange={e => setUsername(e.target.value)} required data-testid="admin-login-username" />
        <input type="password" placeholder="비밀번호" value={password} onChange={e => setPassword(e.target.value)} required data-testid="admin-login-password" />
        {error && <p className="error-text">{error}</p>}
        <button type="submit" disabled={isLoading} data-testid="admin-login-submit-button">
          {isLoading ? '로그인 중...' : '로그인'}
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;
