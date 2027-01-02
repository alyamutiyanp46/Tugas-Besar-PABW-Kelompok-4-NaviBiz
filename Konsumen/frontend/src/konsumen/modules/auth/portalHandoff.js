const COOKIE = 'navibiz_portal_handoff';
const STORAGE_KEY = 'navibiz.session';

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
        if (data.role !== 'konsumen') return;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken: data.token, user: data.user }));
        document.cookie = `${COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
    } catch {
        // abaikan cookie rusak
    }
}
