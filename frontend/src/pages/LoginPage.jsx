import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { AppContainer, PageHeader, Button, Input, Modal, NaviBizLogo } from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(location.state?.registeredEmail || '');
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
      const session = await login({ email: email.trim(), phone: phone.trim(), password });
      const target = !session?.user?.hasCompletedQuiz
        ? '/quiz'
        : location.state?.from || '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      setServerError(err?.message || 'Gagal masuk. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContainer white>
      <PageHeader transparent onBack={() => navigate('/pilih-peran')} />
      <div className="auth-body">
        <div className="auth-brand-row">
          <NaviBizLogo size={38} variant="gradient" />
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
