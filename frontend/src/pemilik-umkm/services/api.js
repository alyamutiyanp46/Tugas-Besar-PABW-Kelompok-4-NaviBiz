import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('navibiz_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  const base = (api.defaults.baseURL || '').replace(/\/+$/, '');
  const cleanPath = path
    .replace(/^\/+/, '')
    .replace(/^api\/uploads\//, '')
    .replace(/^uploads\//, '');
  return `${base}/uploads/${cleanPath}`;
};

export default api;
