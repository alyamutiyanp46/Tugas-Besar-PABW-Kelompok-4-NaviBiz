import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Store } from 'lucide-react';
import { AppContainer, PageHeader, Button, Input, Modal } from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() && !phone.trim()) {
      next.email = 'Isi alamat email atau nomor WhatsApp.';
    } else if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Format alamat email tidak valid.';
    }
    if (!password) {
      next.password = 'Password wajib diisi.';
    } else if (password.length < 6) {
      next.password = 'Password minimal 6 karakter.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await login({ email: email.trim(), phone: phone.trim(), password });
      const target = location.state?.from || '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(err?.message || 'Gagal masuk. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleDemo = async () => {
    setLoading(true);
    try {
      await login({ email: 'audreyabraham@gmail.com', phone: '812 3456 7890', password: 'demo-password' });
      navigate('/dashboard', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContainer white>
      <PageHeader transparent onBack={() => navigate('/pilih-peran')} />
      <div className="auth-body">
        <div className="auth-brand-row">
          <span className="auth-brand-icon" aria-hidden="true">
            <Store size={22} strokeWidth={2.2} />
          </span>
          <span className="auth-brand-name">
            Navi<span>Biz</span>
          </span>
        </div>

        <div className="auth-heading auth-heading--left">
          <h1 className="auth-title">Masuk ke Akun</h1>
          <p className="auth-subtitle">Kelola rencana bisnis Anda dimanapun, kapanpun.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <Input
            label="Nomor WhatsApp"
            type="tel"
            prefix="+62"
            placeholder="812 3456 7890"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              setErrors((prev) => ({ ...prev, email: '' }));
            }}
          />

          <Input
            label="Alamat Email"
            type="email"
            placeholder="email@toko.com"
            leftIcon={<Mail size={18} />}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: '' }));
            }}
            error={errors.email}
          />

          <div>
            <Input
              label="Password"
              type="password"
              required
              placeholder="Minimal 8 karakter"
              leftIcon={<Lock size={18} />}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: '' }));
              }}
              error={errors.password}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
              <button
                type="button"
                className="auth-link"
                style={{ fontSize: 'var(--text-xs)' }}
                onClick={() => {
                  setForgotOpen(true);
                  setResetSent(false);
                }}
              >
                Lupa password?
              </button>
            </div>
          </div>

          {serverError && (
            <div className="auth-error-banner" role="alert">
              {serverError}
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Masuk
          </Button>

          <div className="auth-divider">atau</div>

          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth
            onClick={handleGoogleDemo}
            disabled={loading}
            leftIcon={
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
            }
          >
            Masuk dengan Google
          </Button>
        </form>

        <p className="auth-switch">
          Belum punya akun?{' '}
          <button type="button" className="auth-link" onClick={() => navigate('/register')}>
            Daftar Sekarang
          </button>
        </p>
      </div>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Reset Password">
        {resetSent ? (
          <div className="stack-3">
            <p className="text-sm m-0" style={{ color: 'var(--color-text-secondary)' }}>
              Tautan reset password (simulasi) telah dikirim ke <strong>{resetEmail}</strong>.
            </p>
            <Button variant="primary" fullWidth onClick={() => setForgotOpen(false)}>
              Mengerti
            </Button>
          </div>
        ) : (
          <div className="stack-4">
            <p className="text-sm m-0" style={{ color: 'var(--color-text-tertiary)' }}>
              Masukkan email terdaftar untuk menerima tautan pemulihan kata sandi.
            </p>
            <Input
              label="Alamat Email"
              type="email"
              placeholder="email@toko.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />
            <Button
              variant="primary"
              fullWidth
              disabled={!resetEmail.trim()}
              onClick={() => setResetSent(true)}
            >
              Kirim Tautan Reset
            </Button>
          </div>
        )}
      </Modal>
    </AppContainer>
  );
}
