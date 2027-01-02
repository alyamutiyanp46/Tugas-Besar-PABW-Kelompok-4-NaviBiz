import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { AppContainer, LoadingState } from '../components/index.js';
import { PortalRedirect } from './PortalRedirect.jsx';

/**
 * Role-based protected route (placeholder untuk integrasi Supabase Auth / JWT nanti).
 * @param {{ allowedRoles?: string[], children: React.ReactNode }} props
 */
export function ProtectedRoute({ allowedRoles = ['calon_pemilik', 'pemilik_umkm'], children }) {
  const { isAuthenticated, role, initializing } = useAuth();
  useLocation();

  if (initializing) {
    return (
      <AppContainer>
        <div className="nb-main-content nb-main-content--no-nav">
          <LoadingState message="Memeriksa sesi..." rows={2} />
        </div>
      </AppContainer>
    );
  }

  if (!isAuthenticated) {
    return <PortalRedirect to="/login" />;
  }

  if (allowedRoles.length > 0 && role && !allowedRoles.includes(role)) {
    return <PortalRedirect to="/login" />;
  }

  return children;
}
