import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import 'material-symbols/rounded.css';
import './shared/styles/tokens.css';
import './shared/styles/base.css';
import './shared/styles/components.css';
import './shared/styles/pages.css';
import App from './App';
import { consumePortalHandoff } from './modules/auth/portalHandoff';

/**
 * Supabase mengirim token recovery di hash URL (mis. #access_token=...&type=recovery).
 * HashRouter memakai hash untuk path, jadi pindahkan token ke sessionStorage lalu
 * arahkan hash ke route /reset-password sebelum aplikasi dirender.
 */
function prepareRecoveryRedirect() {
    try {
        const rawHash = window.location.hash;
        if (!rawHash || rawHash.startsWith('#/')) return;
        const params = new URLSearchParams(rawHash.slice(1));
        const hasRecoveryToken = params.get('type') === 'recovery' && params.get('access_token');
        const hasError = params.has('error_description') || params.has('error_code');
        if (!hasRecoveryToken && !hasError) return;

        if (hasRecoveryToken) {
            window.sessionStorage.setItem('navibiz.reset_token', params.get('access_token'));
            window.sessionStorage.removeItem('navibiz.reset_error');
        } else {
            window.sessionStorage.removeItem('navibiz.reset_token');
            window.sessionStorage.setItem(
                'navibiz.reset_error',
                params.get('error_description') || 'Link reset password tidak valid atau sudah kedaluwarsa.',
            );
        }
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/reset-password`);
    } catch {
        // abaikan bila storage tidak tersedia
    }
}

prepareRecoveryRedirect();
consumePortalHandoff();

// Setelah logout, jangan biarkan tombol back menampilkan halaman dari bfcache.
window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
});

createRoot(document.getElementById('root')).render(<StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>);
