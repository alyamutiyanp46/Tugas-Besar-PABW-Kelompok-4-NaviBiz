import { useEffect } from 'react';

const PORTAL_URL = (import.meta.env.VITE_PORTAL_URL || 'http://localhost:5177').replace(/\/+$/, '');

/** Arahkan halaman auth lokal ke portal login bersama. */
export function PortalRedirect({ to = '/login' }) {
    useEffect(() => {
        window.location.replace(`${PORTAL_URL}/#${to}`);
    }, [to]);
    return null;
}
