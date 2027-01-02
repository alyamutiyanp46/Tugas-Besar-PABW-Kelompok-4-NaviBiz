import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Lock } from 'lucide-react';
import { AppContainer, PageHeader, Button, Input } from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

function getStrength(password) {
  if (!password) return null;
  if (password.length < 6) return { level: 1, label: 'Lemah', cls: 'strength-bar--weak', color: 'var(--color-danger-600)' };
  if (password.length < 8) return { level: 2, label: 'Sedang', cls: 'strength-bar--medium', color: 'var(--color-warning-600)' };
  return { level: 3, label: 'Kuat', cls: 'strength-bar--strong', color: 'var(--color-success-600)' };
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
    setServerError('');
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Nama lengkap wajib diisi.';
    if (!form.email.trim()) next.email = 'Alamat email wajib diisi.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Format email tidak valid.';
    if (!form.phone.trim()) next.phone = 'Nomor WhatsApp wajib diisi.';
    if (!form.password) next.password = 'Password wajib diisi.';
    else if (form.password.length < 8) next.password = 'Password minimal 8 karakter.';
    if (form.confirm !== form.password) next.confirm = 'Konfirmasi password tidak cocok.';
    if (!agree) next.agree = 'Kamu harus menyetujui Syarat & Ketentuan.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await calonPemilikService.register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      navigate('/verify-otp', { state: { phone: form.phone.trim() } });
    } catch (err) {
      setServerError(err?.message || 'Registrasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  const strength = getStrength(form.password);

  return (
    <AppContainer white>
      <PageHeader title="Buat Akun" onBack={() => navigate('/login')} />
      <div className="auth-body">
        <div className="step-segments" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }} aria-hidden="true">
          <span className="step-segment is-active" />
          <span className="step-segment" />
          <span className="step-segment" />
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <Input
            label="Nama Lengkap"
            required
            placeholder="cth: Sari Dewi Rahayu"
            leftIcon={<User size={18} />}
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            error={errors.name}
          />

          <Input
            label="Alamat Email"
            type="email"
            required
            placeholder="email@toko.com"
            leftIcon={<Mail size={18} />}
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            error={errors.email}
          />

          <Input
            label="Nomor WhatsApp"
            type="tel"
            required
            prefix="+62"
            placeholder="812 3456 7890"
            value={form.phone}
            onChange={(e) => setField('phone', e.target.value)}
            error={errors.phone}
          />

          <div className="stack-2">
            <Input
              label="Password"
              type="password"
              required
              placeholder="Minimal 8 karakter"
              leftIcon={<Lock size={18} />}
              value={form.password}
              onChange={(e) => setField('password', e.target.value)}
              error={errors.password}
            />
            {strength && (
              <div className="row-center" style={{ justifyContent: 'space-between' }}>
                <div className="strength-bars" style={{ flex: 1 }}>
                  {[1, 2, 3].map((idx) => (
                    <span key={idx} className={`strength-bar ${idx <= strength.level ? strength.cls : ''}`} />
                  ))}
                </div>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: strength.color }}>
                  {strength.label}
                </span>
              </div>
            )}
          </div>

          <Input
            label="Konfirmasi Password"
            type="password"
            required
            placeholder="Ulangi password"
            leftIcon={<Lock size={18} />}
            value={form.confirm}
            onChange={(e) => setField('confirm', e.target.value)}
            error={errors.confirm}
          />

          <div>
            <label
              htmlFor="agree-terms"
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
                lineHeight: 1.5,
                cursor: 'pointer',
              }}
            >
              <input
                id="agree-terms"
                type="checkbox"
                checked={agree}
                onChange={(e) => {
                  setAgree(e.target.checked);
                  setErrors((prev) => ({ ...prev, agree: '' }));
                }}
                style={{ width: 18, height: 18, marginTop: 2, accentColor: 'var(--color-primary-500)', flexShrink: 0 }}
              />
              <span>
                Saya menyetujui <strong style={{ color: 'var(--color-primary-600)' }}>Syarat &amp; Ketentuan</strong>{' '}
                dan <strong style={{ color: 'var(--color-primary-600)' }}>Kebijakan Privasi</strong> NaviBiz.
              </span>
            </label>
            {errors.agree && <p className="nb-field__error" style={{ marginTop: 4 }}>{errors.agree}</p>}
          </div>

          {serverError && <div className="auth-error-banner" role="alert">{serverError}</div>}

          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Daftar Sekarang
          </Button>
        </form>

        <p className="auth-switch">
          Sudah punya akun?{' '}
          <button type="button" className="auth-link" onClick={() => navigate('/login')}>
            Masuk
          </button>
        </p>
      </div>
    </AppContainer>
  );
}
