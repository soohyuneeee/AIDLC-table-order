import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { Category, MenuItem } from '../../types';
import MenuForm from './MenuForm';
import ConfirmDialog from '../shared/ConfirmDialog';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/admin.css';

const MenuManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') navigate('/admin/login');
  }, [isAuthenticated, user, navigate]);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [catRes, menuRes] = await Promise.all([
        api.get('/menus/categories', { params: { store_id: user.store_id } }),
        api.get('/menus', { params: { store_id: user.store_id } }),
      ]);
      setCategories(catRes.data);
      setMenuItems(menuRes.data);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (menuId: number) => {
    try {
      await api.delete(`/menus/${menuId}`);
      fetchData();
    } catch (err) {
      console.error('Failed to delete menu:', err);
    }
    setDeleteTarget(null);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/menus/categories', { name: newCategoryName });
      setNewCategoryName('');
      setShowCategoryForm(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || '카테고리 추가 실패');
    }
  };

  const filtered = selectedCategory
    ? menuItems.filter(i => i.category_id === selectedCategory)
    : menuItems;

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="menu-management" data-testid="menu-management">
      <header className="admin-header">
        <button onClick={() => navigate('/admin/dashboard')} data-testid="menu-mgmt-back">← 대시보드</button>
        <h1>메뉴 관리</h1>
        <div>
          <button onClick={() => setShowCategoryForm(!showCategoryForm)} data-testid="add-category-toggle">+ 카테고리</button>
          <button onClick={() => { setEditItem(null); setShowForm(true); }} data-testid="add-menu-toggle">+ 메뉴</button>
        </div>
      </header>
      {showCategoryForm && (
        <form className="add-category-form" onSubmit={handleAddCategory} data-testid="add-category-form">
          <input type="text" placeholder="카테고리명" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} required data-testid="add-category-name" />
          <button type="submit" data-testid="add-category-submit">추가</button>
        </form>
      )}
      <nav className="category-nav">
        <button className={!selectedCategory ? 'active' : ''} onClick={() => setSelectedCategory(null)}>전체</button>
        {categories.map(cat => (
          <button key={cat.id} className={selectedCategory === cat.id ? 'active' : ''} onClick={() => setSelectedCategory(cat.id)}>
            {cat.name}
          </button>
        ))}
      </nav>
      <div className="menu-admin-list">
        {filtered.map(item => (
          <div key={item.id} className="menu-admin-card" data-testid={`menu-admin-${item.id}`}>
            <div className="menu-admin-info">
              {item.image_url && <img src={item.image_url} alt={item.name} />}
              <div>
                <strong>{item.name}</strong>
                <span>{item.price.toLocaleString()}원</span>
                {!item.is_active && <span className="inactive-badge">비활성</span>}
              </div>
            </div>
            <div className="menu-admin-actions">
              <button onClick={() => { setEditItem(item); setShowForm(true); }} data-testid={`menu-edit-${item.id}`}>수정</button>
              <button className="btn-delete" onClick={() => setDeleteTarget(item.id)} data-testid={`menu-delete-${item.id}`}>삭제</button>
            </div>
          </div>
        ))}
      </div>
      {showForm && (
        <MenuForm
          menuItem={editItem}
          categories={categories}
          onSave={() => { setShowForm(false); setEditItem(null); fetchData(); }}
          onCancel={() => { setShowForm(false); setEditItem(null); }}
        />
      )}
      {deleteTarget && (
        <ConfirmDialog title="메뉴 삭제" message="이 메뉴를 삭제하시겠습니까?" onConfirm={() => handleDelete(deleteTarget)} onCancel={() => setDeleteTarget(null)} confirmText="삭제" />
      )}
    </div>
  );
};

export default MenuManagement;
