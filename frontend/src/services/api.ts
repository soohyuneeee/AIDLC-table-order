import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

const getRole = (): 'admin' | 'table' => {
  return window.location.pathname.startsWith('/admin') ? 'admin' : 'table';
};

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const role = getRole();
  const token = localStorage.getItem(`token_${role}`);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isLoginRequest = error.config?.url?.includes('/auth/');
      if (!isLoginRequest) {
        const role = getRole();
        localStorage.removeItem(`token_${role}`);
        localStorage.removeItem(`user_${role}`);
        window.location.href = role === 'admin' ? '/admin/login' : '/customer/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
