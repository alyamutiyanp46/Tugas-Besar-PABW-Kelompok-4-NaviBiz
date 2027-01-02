const COOKIE = 'navibiz_portal_handoff';
const TOKEN_KEY = 'navibiz_token';
const USER_KEY = 'navibiz_user';
const AUTH_TIME_KEY = 'navibiz_auth_at';
const SIGNED_OUT_COOKIE = 'navibiz_signed_out';
export const PORTAL_URL = (import.meta.env.VITE_PORTAL_URL || 'http://localhost:5177').replace(/\/+$/, '');

function readCookie(name) {
  const row = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
  if (!row) return '';
  return decodeURIComponent(row.slice(row.indexOf('=') + 1));
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(AUTH_TIME_KEY, String(Date.now()));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(AUTH_TIME_KEY);
  clearPortalHandoff();
}

export function clearPortalHandoff() {
  document.cookie = `${COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
}

export function markSignedOut() {
  document.cookie = `${SIGNED_OUT_COOKIE}=${Date.now()}; path=/; max-age=2592000; SameSite=Lax`;
}

/** true bila sesi role ini dibuat sebelum logout terakhir di browser yang sama. */
export function isSessionInvalidated() {
  const authAt = Number(localStorage.getItem(AUTH_TIME_KEY)) || 0;
  const signedOutAt = Number(readCookie(SIGNED_OUT_COOKIE)) || 0;
  return signedOutAt > 0 && signedOutAt > authAt;
}

export function redirectToPortalLogin() {
  window.location.replace(`${PORTAL_URL}/#/login`);
}

export function logoutToPortal() {
  clearAuthSession();
  markSignedOut();
  redirectToPortalLogin();
}

/** Ambil sesi dari portal (cookie lintas port localhost) lalu simpan ke localStorage role ini. */
export function consumePortalHandoff() {
  try {
    const raw = readCookie(COOKIE);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!data?.role || !data?.token || !data?.user) return;
    if (data.role !== 'pemilik_umkm') return;
    saveSession(data.token, data.user);
    clearPortalHandoff();
  } catch {
    // abaikan cookie rusak
  }
}
