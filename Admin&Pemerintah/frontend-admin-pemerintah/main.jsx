import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { consumePortalHandoff } from './shared/auth/portalHandoff'

consumePortalHandoff()

// Setelah logout, jangan biarkan tombol back menampilkan halaman dari bfcache.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
