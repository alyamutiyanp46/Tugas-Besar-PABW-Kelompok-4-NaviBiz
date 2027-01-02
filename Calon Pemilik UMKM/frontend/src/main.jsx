import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/global.css';
import { consumePortalHandoff } from './shared/auth/portalHandoff.js';

consumePortalHandoff();

// Setelah logout, jangan biarkan tombol back menampilkan halaman dari bfcache.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) window.location.reload();
});

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
