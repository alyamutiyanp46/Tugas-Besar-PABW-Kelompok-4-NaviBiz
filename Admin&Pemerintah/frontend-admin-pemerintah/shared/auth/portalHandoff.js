const COOKIE = 'navibiz_portal_handoff';
const SESSION_KEY = 'novbiz_session';

/** Ambil sesi dari portal (cookie lintas port localhost) lalu simpan ke localStorage role ini. */
export function consumePortalHandoff() {
  try {
    const rawCookie = document.cookie
      .split('; ')
      .find((row) => row.startsWith(`${COOKIE}=`));
    if (!rawCookie) return;
    const raw = decodeURIComponent(rawCookie.slice(rawCookie.indexOf('=') + 1));
    const data = JSON.parse(raw);
    if (!data?.role || !data?.token || !data?.user) return;
    if (!['admin', 'pemerintah'].includes(data.role)) return;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token: data.token, user: data.user }));
    document.cookie = `${COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
  } catch {
    // abaikan cookie rusak
  }
}
