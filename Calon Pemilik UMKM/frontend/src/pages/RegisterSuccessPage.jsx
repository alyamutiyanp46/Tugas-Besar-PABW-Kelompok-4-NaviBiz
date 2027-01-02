import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AppContainer, Button } from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';

export function RegisterSuccessPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleGoLogin = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <AppContainer white>
      <div className="auth-body" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: 20 }}>
        <div
          style={{
            width: 84,
            height: 84,
            borderRadius: 'var(--radius-full)',
            background: 'var(--color-success-50)',
            color: 'var(--color-success-500)',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <CheckCircle2 size={46} strokeWidth={2} />
        </div>

        <div className="auth-heading">
          <h1 className="auth-title">Akun Berhasil Dibuat!</h1>
          <p className="auth-subtitle">
            Akun Anda telah aktif. Silakan masuk terlebih dahulu, lalu lengkapi quiz profil bisnis untuk memulai.
          </p>
        </div>

        <Button variant="primary" size="lg" fullWidth onClick={handleGoLogin}>
          Masuk Sekarang
        </Button>
      </div>
    </AppContainer>
  );
}
