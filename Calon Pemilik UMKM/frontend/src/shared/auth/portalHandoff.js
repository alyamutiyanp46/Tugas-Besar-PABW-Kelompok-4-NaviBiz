import {
  AUTH_TIME_KEY,
  HANDOFF_COOKIE,
  TOKEN_STORAGE_KEY,
  clearPortalHandoff,
} from './session.js';

/** Ambil token sesi dari portal (cookie lintas port localhost) lalu simpan ke localStorage role ini. */
export function consumePortalHandoff() {
  try {
    const rawCookie = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${HANDOFF_COOKIE}=`));
    if (!rawCookie) return;
    const raw = decodeURIComponent(rawCookie.slice(rawCookie.indexOf('=') + 1));
    const data = JSON.parse(raw);
    if (!data?.role || !data?.token || !data?.user) return;
    if (data.role !== 'calon_pemilik') return;
    localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    localStorage.setItem(AUTH_TIME_KEY, String(Date.now()));
    clearPortalHandoff();
  } catch {
    // abaikan cookie rusak
  }
}
