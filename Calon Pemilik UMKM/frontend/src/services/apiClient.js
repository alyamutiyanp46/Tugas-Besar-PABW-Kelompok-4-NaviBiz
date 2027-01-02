/**
 * API Client terpusat untuk koneksi frontend ke backend NestJS (nantinya).
 * Base URL dibaca dari environment variable `VITE_API_URL`.
 * Tidak ada secret / API key / Supabase service key di frontend.
 */

import {
  AUTH_TIME_KEY,
  TOKEN_STORAGE_KEY,
  redirectToPortalLogin,
} from '../shared/auth/session.js';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false' || !API_BASE_URL;

export function getAccessToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setAccessToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(AUTH_TIME_KEY, String(Date.now()));
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_TIME_KEY);
  }
}

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} [status=0]
   * @param {Record<string, string>} [fieldErrors]
   */
  constructor(message, status = 0, fieldErrors = undefined) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Helper HTTP fetch terstandarisasi untuk NestJS REST API.
 * Otomatis melampirkan header Authorization Bearer JWT jika tersedia.
 * @param {string} path - Misal '/auth/login' atau '/roadmap'
 * @param {RequestInit & { params?: Record<string, string | number | undefined> }} [options]
 */
export async function apiRequest(path, options = {}) {
  const { params, headers, body, ...rest } = options;
  const query = params
    ? '?' +
      Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';

  const token = getAccessToken();
  const isFormData = body instanceof FormData;

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}${query}`, {
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: isFormData || typeof body === 'string' || body === undefined ? body : JSON.stringify(body),
      ...rest,
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi internetmu.', 0);
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    // Sesi hilang/tidak valid: hapus token lalu arahkan ke halaman login
    if (res.status === 401 && !path.startsWith('/auth/')) {
      setAccessToken('');
      redirectToPortalLogin();
    }

    const message =
      (Array.isArray(payload?.message) ? payload.message[0] : payload?.message) ||
      `Permintaan gagal (HTTP ${res.status})`;
    throw new ApiError(message, res.status, payload?.errors);
  }

  return payload;
}

/**
 * Helper untuk membuat query delay kecil agar state loading terlihat natural saat mode mock.
 */
export function simulateDelay(ms = 260) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}