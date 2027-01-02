import { useEffect } from 'react';

const PORTAL_URL = (import.meta.env.VITE_PORTAL_URL || 'http://localhost:5177').replace(/\/+$/, '');

/** Halaman pilih peran lama di root Vite dialihkan ke portal bersama. */
export default function PickerApp() {
  useEffect(() => {
    window.location.replace(`${PORTAL_URL}/#/`);
  }, []);

  return (
    <main className="picker">
      <p className="picker-lead">Mengalihkan ke portal NaviBiz...</p>
    </main>
  );
}
