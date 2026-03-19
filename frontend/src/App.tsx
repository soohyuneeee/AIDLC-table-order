import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginSetup from './components/customer/LoginSetup';
import MenuPage from './components/customer/MenuPage';
import OrderHistory from './components/customer/OrderHistory';
import AdminLogin from './components/admin/AdminLogin';
import Dashboard from './components/admin/Dashboard';
import TableManagement from './components/admin/TableManagement';
import MenuManagement from './components/admin/MenuManagement';
import MusicPlayer from './components/admin/MusicPlayer';
import ComboManagement from './components/admin/ComboManagement';

const RootRedirect: React.FC = () => {
  const adminToken = localStorage.getItem('token_admin');
  const tableToken = localStorage.getItem('token_table');
  if (adminToken) return <Navigate to="/admin/dashboard" replace />;
  if (tableToken) return <Navigate to="/customer/menu" replace />;
  return <Navigate to="/customer/login" replace />;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/customer/login" element={<LoginSetup />} />
          <Route path="/customer/menu" element={<MenuPage />} />
          <Route path="/customer/orders" element={<OrderHistory />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/tables" element={<TableManagement />} />
          <Route path="/admin/menus" element={<MenuManagement />} />
          <Route path="/admin/music" element={<MusicPlayer />} />
          <Route path="/admin/combos" element={<ComboManagement />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
