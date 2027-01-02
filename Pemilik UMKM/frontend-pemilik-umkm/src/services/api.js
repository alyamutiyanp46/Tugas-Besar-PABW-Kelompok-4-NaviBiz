import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:3000/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  // Let the browser attach the multipart boundary for FormData uploads.
  // Keeping the instance-wide JSON content type here serializes the form and
  // causes product images to be omitted while the other fields still save.
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type'];
    delete config.headers['content-type'];
  }
  const token = localStorage.getItem('navibiz_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Temporarily disabled token clearing so prototype navigation isn't interrupted by backend 401 errors.
      // localStorage.removeItem('navibiz_token');
      // localStorage.removeItem('navibiz_user');
    }
    return Promise.reject(error);
  }
);

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = api.defaults.baseURL.replace('/api', '');
  // Ensure the path is prefixed with application/uploads/ if it doesn't already contain it
  const cleanPath = path.startsWith('application/uploads/') ? path : `application/uploads/${path}`;
  return `${base}/${cleanPath}`;
};

export default api;
