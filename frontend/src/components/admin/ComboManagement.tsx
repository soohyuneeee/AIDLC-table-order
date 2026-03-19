import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { MenuItem, Category } from '../../types';
import ConfirmDialog from '../shared/ConfirmDialog';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/admin.css';

interface ComboItem {
  id: number;
  menu_item_id: number;
}

interface Combo {
  id: number;
  store_id: number;
  name: string;
  bonus_menu_item_id: number | null;
  bonus_price: number;
  is_active: boolean;
  required_items: ComboItem[];
}

const ComboManagement: React.FC = () => {
  const [combos, setCombos] = useState<Combo[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editCombo, setEditCombo] = useState<Combo | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formRequiredIds, setFormRequiredIds] = useState<number[]>([]);
  const [formBonusId, setFormBonusId] = useState('');
  const [formBonusPrice, setFormBonusPrice] = useState('');
  const [formError, setFormError] = useState('');

  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') navigate('/admin/login');
  }, [isAuthenticated, user, navigate]);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [comboRes, menuRes] = await Promise.all([
        api.get('/combos'),
        api.get('/menus', { params: { store_id: user.store_id } }),
      ]);
      setCombos(comboRes.data);
      setMenuItems(menuRes.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openForm = (combo: Combo | null) => {
    if (combo) {
      setEditCombo(combo);
      setFormName(combo.name);
      setFormRequiredIds(combo.required_items.map(i => i.menu_item_id));
      setFormBonusId(combo.bonus_menu_item_id?.toString() || '');
      setFormBonusPrice(combo.bonus_price.toString());
    } else {
      setEditCombo(null);
      setFormName('');
      setFormRequiredIds([]);
      setFormBonusId('');
      setFormBonusPrice('');
    }
    setFormError('');
    setShowForm(true);
  };

  const toggleRequired = (menuId: number) => {
    setFormRequiredIds(prev =>
      prev.includes(menuId) ? prev.filter(id => id !== menuId) : [...prev, menuId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formRequiredIds.length < 2) { setFormError('필수 메뉴를 2개 이상 선택하세요'); return; }
    if (!formBonusId) { setFormError('보너스 메뉴를 선택하세요'); return; }

    const payload = {
      name: formName,
      required_menu_item_ids: formRequiredIds,
      bonus_menu_item_id: Number(formBonusId),
      bonus_price: Number(formBonusPrice) || 0,
    };

    try {
      if (editCombo) {
        await api.put(`/combos/${editCombo.id}`, payload);
      } else {
        await api.post('/combos', payload);
      }
      setShowForm(false);
      fetchData();
    } catch (err: any) {
      setFormError(err.response?.data?.detail || '저장에 실패했습니다.');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/combos/${id}`);
      fetchData();
    } catch (err) {
      console.error('Delete failed:', err);
    }
    setDeleteTarget(null);
  };

  const handleToggle = async (id: number) => {
    try {
      await api.put(`/combos/${id}/toggle`);
      fetchData();
    } catch (err) {
      console.error('Toggle failed:', err);
    }
  };

  const getMenuName = (menuId: number) => menuItems.find(m => m.id === menuId)?.name || `Menu #${menuId}`;

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="combo-management" data-testid="combo-management">
      <header className="admin-header">
        <button onClick={() => navigate('/admin/dashboard')} data-testid="combo-back">← 대시보드</button>
        <h1>비밀 콤보 관리</h1>
        <button onClick={() => openForm(null)} data-testid="combo-add">+ 콤보 추가</button>
      </header>

      <div className="combo-list">
        {combos.length === 0 ? (
          <p className="empty-text">등록된 콤보가 없습니다</p>
        ) : combos.map(combo => (
          <div key={combo.id} className={`combo-card ${combo.is_active ? '' : 'inactive'}`} data-testid={`combo-${combo.id}`}>
            <div className="combo-card-info">
              <strong>{combo.name}</strong>
              <span className="combo-required">필수: {combo.required_items.map(i => getMenuName(i.menu_item_id)).join(' + ')}</span>
              <span className="combo-bonus-info">보너스: {getMenuName(combo.bonus_menu_item_id || 0)} ({combo.bonus_price.toLocaleString()}원)</span>
            </div>
            <div className="combo-card-actions">
              <button onClick={() => handleToggle(combo.id)} data-testid={`combo-toggle-${combo.id}`}>
                {combo.is_active ? '비활성화' : '활성화'}
              </button>
              <button onClick={() => openForm(combo)} data-testid={`combo-edit-${combo.id}`}>수정</button>
              <button className="btn-delete" onClick={() => setDeleteTarget(combo.id)} data-testid={`combo-delete-${combo.id}`}>삭제</button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="confirm-overlay" data-testid="combo-form">
          <div className="order-detail-panel">
            <h2>{editCombo ? '콤보 수정' : '콤보 추가'}</h2>
            <form onSubmit={handleSubmit}>
              <label>콤보 이름<input type="text" value={formName} onChange={e => setFormName(e.target.value)} required data-testid="combo-form-name" /></label>

              <label>필수 메뉴 (2개 이상 선택)</label>
              <div className="combo-menu-select">
                {menuItems.map(m => (
                  <label key={m.id} className={`combo-menu-chip ${formRequiredIds.includes(m.id) ? 'selected' : ''}`}>
                    <input type="checkbox" checked={formRequiredIds.includes(m.id)} onChange={() => toggleRequired(m.id)} />
                    {m.name}
                  </label>
                ))}
              </div>

              <label>보너스 메뉴
                <select value={formBonusId} onChange={e => setFormBonusId(e.target.value)} data-testid="combo-form-bonus">
                  <option value="">선택</option>
                  {menuItems.map(m => <option key={m.id} value={m.id}>{m.name} ({m.price.toLocaleString()}원)</option>)}
                </select>
              </label>

              <label>특별 가격<input type="number" value={formBonusPrice} onChange={e => setFormBonusPrice(e.target.value)} min={0} data-testid="combo-form-price" /></label>

              {formError && <p className="error-text">{formError}</p>}
              <div className="confirm-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowForm(false)}>취소</button>
                <button type="submit" className="btn-confirm">저장</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog title="콤보 삭제" message="이 콤보를 삭제하시겠습니까?" onConfirm={() => handleDelete(deleteTarget)} onCancel={() => setDeleteTarget(null)} confirmText="삭제" />
      )}
    </div>
  );
};

export default ComboManagement;
