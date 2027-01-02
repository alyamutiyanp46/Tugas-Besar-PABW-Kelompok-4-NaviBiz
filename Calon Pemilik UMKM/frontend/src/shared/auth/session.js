export const TOKEN_STORAGE_KEY = 'navibiz_access_token';
export const AUTH_TIME_KEY = 'navibiz_auth_at';
export const HANDOFF_COOKIE = 'navibiz_portal_handoff';
export const SIGNED_OUT_COOKIE = 'navibiz_signed_out';
export const PORTAL_URL = (import.meta.env.VITE_PORTAL_URL || 'http://localhost:5177').replace(/\/+$/, '');

function readCookie(name) {
  const row = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
  if (!row) return '';
  return decodeURIComponent(row.slice(row.indexOf('=') + 1));
}

export function clearPortalHandoff() {
  document.cookie = `${HANDOFF_COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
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
