import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AppContainer, Button } from '../shared/components/index.js';

export function RegisterSuccessPage() {
  const navigate = useNavigate();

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
            Selamat datang di NaviBiz! Akun Anda telah aktif dan siap digunakan untuk merencanakan usaha impian.
          </p>
        </div>

        <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/quiz', { replace: true })}>
          Kenali Profil Bisnis Saya
        </Button>
        <Button variant="ghost" fullWidth onClick={() => navigate('/dashboard', { replace: true })}>
          Lewati ke Beranda
        </Button>
      </div>
    </AppContainer>
  );
}
