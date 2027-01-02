import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { AppContainer, PageHeader, Button, Input, Modal, NaviBizLogo } from '../shared/components/index.js';
import { portalLogin, redirectToRoleDashboard } from '../lib/auth.js';

export function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Alamat email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Format alamat email tidak valid.';
    }
    if (!password) {
      next.password = 'Password wajib diisi.';
    } else if (password.length < 8) {
      next.password = 'Password minimal 8 karakter.';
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
      const result = await portalLogin({ email, password });
      redirectToRoleDashboard(result.role, result.session);
    } catch (err) {
      setServerError(err?.message || 'Gagal masuk. Silakan coba lagi.');
      setLoading(false);
    }
  };

  return (
    <AppContainer white>
      <PageHeader transparent onBack={() => navigate('/')} />
      <div className="auth-body">
        <div className="auth-brand-row">
          <NaviBizLogo size={38} variant="gradient" />
          <span className="auth-brand-name">
            Navi<span>Biz</span>
          </span>
        </div>

        <div className="auth-heading auth-heading--left">
          <h1 className="auth-title">Masuk ke Akun</h1>
          <p className="auth-subtitle">Kelola bisnis UMKM Anda dimanapun, kapanpun.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <Input
            label="Alamat Email"
            type="email"
            placeholder="email@toko.com"
            leftIcon={<Mail size={18} />}
            value={email}
            autoComplete="username"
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
              autoComplete="current-password"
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
                onClick={() => setForgotOpen(true)}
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
          <button type="button" className="auth-link" onClick={() => navigate('/pilih-peran')}>
            Daftar Sekarang
          </button>
        </p>
      </div>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Lupa Password">
        <div className="stack-4">
          <p className="text-sm m-0" style={{ color: 'var(--color-text-secondary)' }}>
            Reset password sementara ditangani Admin NaviBiz. Hubungi pengelola NaviBiz dan sebutkan
            email akun kamu untuk mendapatkan bantuan.
          </p>
          <Button variant="primary" fullWidth onClick={() => setForgotOpen(false)}>
            Mengerti
          </Button>
        </div>
      </Modal>
    </AppContainer>
  );
}
