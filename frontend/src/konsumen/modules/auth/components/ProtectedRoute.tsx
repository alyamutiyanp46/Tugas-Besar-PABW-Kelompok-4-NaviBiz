import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../../../shared/types/entities';
import { Button } from '../../../shared/components/Button';
import { Icon } from '../../../shared/components/Icon';

/**
 * Protected route + role guard.
 * Placeholder: nanti validasi token/JWT dilakukan di sini & di backend.
 */
export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: Role[];
  children: ReactNode;
}) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="state" aria-busy="true">
        <span className="skeleton" style={{ width: 56, height: 56, borderRadius: '50%' }} />
        <p className="state__desc">Memeriksa sesi...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/masuk" replace state={{ from: location.pathname + location.search }} />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="state" role="alert">
        <span className="state__icon state__icon--error">
          <Icon name="lock" size={30} />
        </span>
        <p className="state__title">Akses ditolak</p>
        <p className="state__desc">Halaman ini hanya untuk role {allowedRoles.join(', ')}.</p>
        <Button variant="primary" size="sm" onClick={() => { window.location.hash = '#/' }}>
          Kembali ke Beranda
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
