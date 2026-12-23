import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, TrendingUp, Package } from 'lucide-react';
import { AppContainer } from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';

export function SplashPage() {
  const navigate = useNavigate();
  const { isAuthenticated, initializing } = useAuth();

  useEffect(() => {
    if (initializing) return;
    const timer = setTimeout(() => {
      navigate(isAuthenticated ? '/dashboard' : '/pilih-peran', { replace: true });
    }, 1800);
    return () => clearTimeout(timer);
  }, [isAuthenticated, initializing, navigate]);

  return (
    <AppContainer>
      <div className="splash-screen">
        <div />
        <div className="splash-center">
          <div className="splash-logo-box" aria-hidden="true">
            <Store size={38} strokeWidth={2} />
          </div>
          <h1 className="splash-brand">NaviBiz</h1>

          <div className="splash-illustration" aria-hidden="true">
            <Store size={80} strokeWidth={1.6} color="#ffffff" />
            <span className="splash-illustration__badge splash-illustration__badge--tl">
              <TrendingUp size={20} strokeWidth={2.2} />
            </span>
            <span className="splash-illustration__badge splash-illustration__badge--br">
              <Package size={20} strokeWidth={2.2} />
            </span>
          </div>

          <p className="splash-tagline">Kelola Bisnis UMKM Lebih Mudah dan Cerdas</p>
        </div>

        <button
          type="button"
          className="splash-loading"
          style={{ background: 'none', border: 0, color: 'inherit', cursor: 'pointer' }}
          onClick={() => navigate(isAuthenticated ? '/dashboard' : '/pilih-peran', { replace: true })}
        >
          MEMUAT DATA...
        </button>
      </div>
    </AppContainer>
  );
}
