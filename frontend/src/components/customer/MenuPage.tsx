import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { CartProvider, useCart } from '../../contexts/CartContext';
import api from '../../services/api';
import { Category, MenuItem as MenuItemType } from '../../types';
import CategoryNav from './CategoryNav';
import MenuCard from './MenuCard';
import CartDrawer from './CartDrawer';
import MusicRequest from './MusicRequest';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/customer.css';
import '../../styles/music.css';

const MenuPageContent: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [dailySales, setDailySales] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'table') {
      navigate('/customer/login');
    }
  }, [isAuthenticated, user, navigate]);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [catRes, menuRes, salesRes] = await Promise.all([
        api.get('/menus/categories', { params: { store_id: user.store_id } }),
        api.get('/menus', { params: { store_id: user.store_id } }),
        api.get('/stats/daily-sales').catch(() => ({ data: {} })),
      ]);
      setCategories(catRes.data);
      setMenuItems(menuRes.data);
      setDailySales(salesRes.data);
    } catch (err) {
      console.error('Failed to fetch menus:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = selectedCategory
    ? menuItems.filter(i => i.category_id === selectedCategory)
    : menuItems;

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="menu-page" data-testid="menu-page">
      <header className="menu-header">
        <h1>메뉴</h1>
        <button className="btn-orders" onClick={() => navigate('/customer/orders')} data-testid="menu-orders-button">
          주문내역
        </button>
      </header>
      <CategoryNav categories={categories} selectedCategory={selectedCategory} onSelect={setSelectedCategory} />
      <div className="menu-grid">
        {filtered.map(item => (
          <MenuCard key={item.id} menuItem={item} salesCount={dailySales[item.id] || 0} />
        ))}
      </div>
      {totalItems > 0 && (
        <button className="cart-fab" onClick={() => setCartOpen(true)} data-testid="cart-fab-button">
          장바구니 ({totalItems})
        </button>
      )}
      <MusicRequest />
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
};

const MenuPage: React.FC = () => (
  <CartProvider>
    <MenuPageContent />
  </CartProvider>
);

export default MenuPage;
