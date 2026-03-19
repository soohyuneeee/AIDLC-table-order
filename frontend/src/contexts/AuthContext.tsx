import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface User {
  store_id: number;
  role: 'admin' | 'table';
  table_id?: number;
  session_id?: number;
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  user: null,
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

const getStorageKey = (role: string) => ({
  token: `token_${role}`,
  user: `user_${role}`,
});

const detectRole = (): 'admin' | 'table' => {
  return window.location.pathname.startsWith('/admin') ? 'admin' : 'table';
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const role = detectRole();
  const keys = getStorageKey(role);

  const [token, setToken] = useState<string | null>(localStorage.getItem(keys.token));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(keys.user);
    return saved ? JSON.parse(saved) : null;
  });

  const login = useCallback((newToken: string, newUser: User) => {
    const k = getStorageKey(newUser.role);
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem(k.token, newToken);
    localStorage.setItem(k.user, JSON.stringify(newUser));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(keys.token);
    localStorage.removeItem(keys.user);
  }, [keys.token, keys.user]);

  // Sync when navigating between admin/customer
  useEffect(() => {
    const savedToken = localStorage.getItem(keys.token);
    const savedUser = localStorage.getItem(keys.user);
    if (savedToken !== token) setToken(savedToken);
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      if (parsed?.role !== user?.role || parsed?.table_id !== user?.table_id) {
        setUser(parsed);
      }
    }
  }, [keys.token, keys.user]);

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp * 1000 < Date.now()) {
          logout();
        }
      } catch {
        logout();
      }
    }
  }, [token, logout]);

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
