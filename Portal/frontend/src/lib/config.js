const stripSlash = (value) => String(value || '').replace(/\/+$/, '');

export const PORTAL_URL = stripSlash(import.meta.env.VITE_PORTAL_URL || 'http://localhost:5177');

export const API = {
  admin: stripSlash(import.meta.env.VITE_ADMIN_API_URL || 'http://localhost:3000/api'),
  calon: stripSlash(import.meta.env.VITE_CALON_API_URL || 'http://localhost:3001/api/v1'),
  pemilik: stripSlash(import.meta.env.VITE_PEMILIK_API_URL || 'http://localhost:3002/api'),
  konsumen: stripSlash(import.meta.env.VITE_KONSUMEN_API_URL || 'http://localhost:3003/api'),
};

export const ROLE_URLS = {
  admin: stripSlash(import.meta.env.VITE_ADMIN_FRONTEND_URL || 'http://localhost:5173'),
  pemerintah: stripSlash(import.meta.env.VITE_ADMIN_FRONTEND_URL || 'http://localhost:5173'),
  pemilik_umkm: stripSlash(import.meta.env.VITE_PEMILIK_FRONTEND_URL || 'http://localhost:5175'),
  calon_pemilik: stripSlash(import.meta.env.VITE_CALON_FRONTEND_URL || 'http://localhost:5174'),
  konsumen: stripSlash(import.meta.env.VITE_KONSUMEN_FRONTEND_URL || 'http://localhost:5176'),
};

export const HANDOFF_COOKIE = 'navibiz_portal_handoff';
