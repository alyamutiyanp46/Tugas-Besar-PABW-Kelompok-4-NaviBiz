import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Field';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { ApiError, getErrorMessage } from '../../../shared/services/api';

function GoogleMark() {
  return (
    <svg className="google-g" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C41.4 35.3 44 30.1 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

interface LoginErrors {
  phone?: string;
  email?: string;
  password?: string;
  general?: string;
}

/** Halaman Masuk — mengikuti desain FIGMA ALYA (WhatsApp, email, password, Google). */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithGoogle } = useAuth();
  const { toast } = useToast();

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loading, setLoading] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationGranted, setLocationGranted] = useState(false);

  const redirectTarget = (location.state as { from?: string } | null)?.from ?? '/beranda';

  const validate = (): LoginErrors => {
    const next: LoginErrors = {};
    const digits = phone.replace(/\D/g, '').replace(/^0+/, '').replace(/^62/, '');
    if (digits.length < 9 || digits.length > 13) {
      next.phone = 'Masukkan nomor WhatsApp yang valid (9-13 digit setelah +62).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Format email tidak valid.';
    }
    if (password.length < 8) {
      next.password = 'Password minimal 8 karakter.';
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      await login({ phone: phone.replace(/\D/g, ''), email: email.trim(), password });
      toast('Berhasil masuk. Selamat datang kembali!', 'success');
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        setErrors(error.fieldErrors);
      } else {
        setErrors({ general: getErrorMessage(error) });
      }
      toast(getErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = () => {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast(`Tautan reset password dikirim ke ${email.trim()}.`, 'success');
    } else {
      toast('Isi alamat email terlebih dahulu untuk reset password.', 'error');
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast('Berhasil masuk dengan Google.', 'success');
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      toast(getErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth-page">
      <header className="auth-top">
        <button type="button" className="auth-back" aria-label="Kembali" onClick={() => navigate('/')}>
          <Icon name="arrow_back" size={22} />
        </button>
      </header>

      <main className="auth">
        <div className="auth__brand">
          <span className="auth__brand-mark" aria-hidden="true">
            <Icon name="storefront" size={28} filled />
          </span>
          <span className="auth__brand-name">
            Navi<span className="auth__brand-accent">Biz</span>
          </span>
        </div>

        <h1 className="auth__title">Masuk ke Akun</h1>
        <p className="auth__subtitle">
          Selamat datang kembali! Masuk untuk melanjutkan belanja dari UMKM lokal di sekitarmu.
        </p>

        <form className="auth__form" onSubmit={handleSubmit} noValidate>
          <Input
            label="Nomor WhatsApp"
            prefix="+62"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="812 3456 7890"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value.replace(/[^\d\s-]/g, ''));
              setErrors((prev) => ({ ...prev, phone: undefined, general: undefined }));
            }}
            error={errors.phone}
            disabled={loading}
          />
          <Input
            label="Alamat Email"
            icon="mail"
            type="email"
            autoComplete="email"
            placeholder="email@contoh.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((prev) => ({ ...prev, email: undefined, general: undefined }));
            }}
            error={errors.email}
            disabled={loading}
          />
          <Input
            label="Password"
            icon="lock"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Minimal 8 karakter"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setErrors((prev) => ({ ...prev, password: undefined, general: undefined }));
            }}
            error={errors.password}
            disabled={loading}
            trailing={
              <button
                type="button"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                onClick={() => setShowPassword((value) => !value)}
              >
                <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={20} />
              </button>
            }
          />

          <div className="auth__row">
            <button type="button" className="auth__link" onClick={handleForgot}>
              Lupa password?
            </button>
          </div>

          {errors.general && (
            <p className="field-error" role="alert">
              <Icon name="error" size={14} />
              {errors.general}
            </p>
          )}

          <Button type="submit" size="lg" block loading={loading}>
            Masuk
          </Button>
        </form>

        <div className="auth__divider">atau</div>

        <button type="button" className="auth__google" onClick={handleGoogle} disabled={loading}>
          <GoogleMark />
          Masuk dengan Google
        </button>

        <p className="auth__switch">
          Belum punya akun?
          <Link to="/daftar" className="auth__switch-link">
            Daftar Sekarang
          </Link>
        </p>

        <p className="auth__demo">
          Akun demo: <strong>budi.setiawan@example.com</strong>
          <br />
          WhatsApp <strong>81234567890</strong> · Password <strong>password123</strong>
        </p>

        <div className="auth__location">
          <button type="button" className="auth__location-btn" onClick={() => setLocationOpen(true)}>
            <Icon name={locationGranted ? 'location_on' : 'near_me'} size={16} />
            {locationGranted ? 'Lokasi Aktif' : 'Fitur Lokasi Aktif'}
          </button>
          <p className="auth__location-desc">
            Aktifkan lokasi untuk menemukan UMKM terdekat dan rekomendasi bisnis lokal yang paling relevan
            untuk Anda.
          </p>
          <p className="auth__footer">NaviBiz • UMKM Ecosystem 2024</p>
        </div>
      </main>

      <BottomSheet open={locationOpen} onClose={() => setLocationOpen(false)} title="Fitur Lokasi Aktif">
        <div className="stack" style={{ alignItems: 'center', textAlign: 'center', gap: 12 }}>
          <span className="state__icon">
            <Icon name="location_on" size={30} filled />
          </span>
          <p className="state__title">Aktifkan lokasi</p>
          <p className="state__desc">
            NaviBiz memakai lokasi kamu untuk menampilkan UMKM terdekat, estimasi jarak, dan promo di sekitarmu.
          </p>
          <Button
            block
            size="lg"
            icon="my_location"
            onClick={() => {
              setLocationGranted(true);
              setLocationOpen(false);
              toast('Lokasi berhasil diaktifkan.', 'success');
            }}
          >
            Aktifkan Lokasi
          </Button>
          <Button variant="secondary" block onClick={() => setLocationOpen(false)}>
            Nanti Saja
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
