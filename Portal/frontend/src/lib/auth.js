import { API, HANDOFF_COOKIE, ROLE_URLS } from './config.js';

const ROLE_TARGET = {
  admin: 'admin',
  pemerintah: 'pemerintah',
  pemilik_umkm: 'pemilik_umkm',
  calon_pemilik: 'calon_pemilik',
  konsumen: 'konsumen',
};

async function postJson(url, body) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const raw = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data: raw, networkError: false };
  } catch {
    return { ok: false, status: 0, data: null, networkError: true };
  }
}

function readMessage(res, fallback) {
  const msg = res?.data?.message ?? res?.data?.error;
  if (Array.isArray(msg)) return msg.join(' ');
  return msg || fallback;
}

function unwrap(data) {
  if (data && typeof data === 'object' && data.data && typeof data.data === 'object') return data.data;
  return data || {};
}

function sessionFrom(data) {
  const result = unwrap(data);
  const token = result.accessToken || result.token || '';
  const user = result.user || null;
  if (!token || !user) throw new Error('Server tidak mengembalikan sesi login.');
  return { token, user };
}

async function roleLogin(role, email, password) {
  const base = { pemilik_umkm: API.pemilik, calon_pemilik: API.calon, konsumen: API.konsumen }[role];
  const res = await postJson(`${base}/auth/login`, { email, password });
  if (!res.ok) {
    return { ok: false, res };
  }
  try {
    return { ok: true, session: sessionFrom(res.data) };
  } catch (err) {
    return { ok: false, res: { ...res, data: { message: err.message } } };
  }
}

/**
 * Login satu pintu untuk semua role.
 * 1. Backend Admin memvalidasi kredensial + membaca role dari public.users.
 * 2. Portal meminta sesi ke backend role tujuan agar bentuk token & profil cocok.
 */
export async function portalLogin({ email, password }) {
  const credentials = { email: String(email).trim().toLowerCase(), password };
  const adminRes = await postJson(`${API.admin}/auth/portal-login`, credentials);

  if (adminRes.ok) {
    const role = ROLE_TARGET[adminRes.data?.role] || adminRes.data?.role;
    if (role === 'admin' || role === 'pemerintah') {
      const token = adminRes.data?.token;
      const user = adminRes.data?.user;
      if (!token || !user) throw new Error('Server tidak mengembalikan sesi login.');
      return { role, session: { token, user } };
    }
    if (role === 'pemilik_umkm' || role === 'calon_pemilik' || role === 'konsumen') {
      const login = await roleLogin(role, credentials.email, credentials.password);
      if (!login.ok) {
        if (login.res?.networkError) throw new Error('Server role belum berjalan. Nyalakan semua backend lalu coba lagi.');
        throw new Error(readMessage(login.res, 'Gagal masuk ke akun role.'));
      }
      return { role, session: login.session };
    }
    throw new Error('Role akun tidak dikenali.');
  }

  if (adminRes.status === 401) {
    throw new Error(readMessage(adminRes, 'Email atau password salah.'));
  }

  // 403 = kredensial benar tetapi akun belum ada di public.users (mis. sinkronisasi tertunda).
  // Coba backend role langsung; role hanya diterima bila profil role-nya cocok.
  const fallbackOrder = ['konsumen', 'pemilik_umkm', 'calon_pemilik'];
  let lastError = '';
  for (const role of fallbackOrder) {
    const login = await roleLogin(role, credentials.email, credentials.password);
    if (!login.ok) {
      if (login.res?.networkError) lastError = 'Server role belum berjalan. Nyalakan semua backend lalu coba lagi.';
      continue;
    }
    const returnedRole = login.session.user?.role;
    if (role === 'konsumen' && returnedRole !== 'konsumen') continue;
    if (role === 'pemilik_umkm' && returnedRole !== 'pemilik_umkm') continue;
    return { role, session: login.session };
  }

  throw new Error(lastError || readMessage(adminRes, 'Akun belum terdaftar di NaviBiz.'));
}

function cookiePayload(role, session) {
  let user = session.user || {};
  if (role === 'calon_pemilik') {
    // Calon mengambil ulang profil lewat token; cookie cukup berisi data penting.
    user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'calon_pemilik',
      hasCompletedQuiz: Boolean(user.hasCompletedQuiz),
    };
  }
  return encodeURIComponent(JSON.stringify({ role, token: session.token, user }));
}

export function redirectToRoleDashboard(role, session) {
  const payload = cookiePayload(role, session);
  document.cookie = `${HANDOFF_COOKIE}=${payload}; path=/; max-age=60; SameSite=Lax`;

  let url = `${ROLE_URLS[role]}/`;
  if (role === 'admin') url = `${ROLE_URLS.admin}/#/admin`;
  else if (role === 'pemerintah') url = `${ROLE_URLS.pemerintah}/#/pemerintah`;
  else if (role === 'pemilik_umkm') url = `${ROLE_URLS.pemilik_umkm}/#/dashboard`;
  else if (role === 'calon_pemilik') {
    const done = Boolean(session.user?.hasCompletedQuiz);
    // Calon memakai BrowserRouter, jadi path tanpa '#'.
    url = `${ROLE_URLS.calon_pemilik}/${done ? 'dashboard' : 'quiz'}`;
  } else if (role === 'konsumen') {
    // Aplikasi Konsumen ada di halaman /konsumen.html, bukan root Vite.
    url = `${ROLE_URLS.konsumen}/konsumen.html#/beranda`;
  }

  window.location.assign(url);
}

export function registerUrl(role) {
  if (role === 'konsumen') return `${ROLE_URLS.konsumen}/konsumen.html#/daftar`;
  if (role === 'pemilik_umkm') return `${ROLE_URLS.pemilik_umkm}/#/register`;
  if (role === 'calon_pemilik') return `${ROLE_URLS.calon_pemilik}/register`;
  return `${ROLE_URLS.konsumen}/konsumen.html#/daftar`;
}
