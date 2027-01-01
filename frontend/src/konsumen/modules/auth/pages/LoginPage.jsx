import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { ApiError, getErrorMessage } from '../../../shared/services/api';
/** Halaman Masuk — mengikuti desain FIGMA ALYA (email, password). */
export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const { toast } = useToast();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const redirectTarget = location.state?.from ?? '/beranda';
    const validate = () => {
        const next = {};
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            next.email = 'Format email tidak valid.';
        }
        if (password.length < 8) {
            next.password = 'Password minimal 8 karakter.';
        }
        return next;
    };
    const handleSubmit = async (event) => {
        event.preventDefault();
        const nextErrors = validate();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0)
            return;
        setLoading(true);
        try {
            await login({ email: email.trim(), password });
            toast('Berhasil masuk. Selamat datang kembali!', 'success');
            navigate(redirectTarget, { replace: true });
        }
        catch (error) {
            if (error instanceof ApiError && error.fieldErrors) {
                setErrors(error.fieldErrors);
            }
            else {
                setErrors({ general: getErrorMessage(error) });
            }
            toast(getErrorMessage(error), 'error');
        }
        finally {
            setLoading(false);
        }
    };
    const handleForgot = () => {
        toast('Fitur reset password belum tersedia. Hubungi navibizsupport@gmail.com untuk bantuan.', 'error');
    };
    return (<div className="page auth-page">
      <header className="auth-top">
        <button type="button" className="auth-back" aria-label="Kembali" onClick={() => navigate('/pilih-peran')}>
          <Icon name="arrow_back" size={22}/>
        </button>
      </header>

      <main className="auth">
        <div className="auth__brand">
          <span className="auth__brand-mark" aria-hidden="true">
            <Icon name="storefront" size={28} filled/>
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
          <Input label="Alamat Email" icon="mail" type="email" autoComplete="email" placeholder="email@contoh.com" value={email} onChange={(event) => {
            setEmail(event.target.value);
            setErrors((prev) => ({ ...prev, email: undefined, general: undefined }));
        }} error={errors.email} disabled={loading}/>
          <Input label="Password" icon="lock" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Minimal 8 karakter" value={password} onChange={(event) => {
            setPassword(event.target.value);
            setErrors((prev) => ({ ...prev, password: undefined, general: undefined }));
        }} error={errors.password} disabled={loading} trailing={<button type="button" aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowPassword((value) => !value)}>
                <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={20}/>
              </button>}/>

          <div className="auth__row">
            <button type="button" className="auth__link" onClick={handleForgot}>
              Lupa password?
            </button>
          </div>

          {errors.general && (<p className="field-error" role="alert">
              <Icon name="error" size={14}/>
              {errors.general}
            </p>)}

          <Button type="submit" size="lg" block loading={loading}>
            Masuk
          </Button>
        </form>

        <p className="auth__switch">
          Belum punya akun?
          <Link to="/daftar" className="auth__switch-link">
            Daftar Sekarang
          </Link>
        </p>

        <p className="auth__demo">
          Akun demo: <strong>budi.setiawan@example.com</strong>
          <br />
          Password <strong>password123</strong>
        </p>

        <p className="auth__footer">NaviBiz • UMKM Ecosystem 2024</p>
      </main>
    </div>);
}
