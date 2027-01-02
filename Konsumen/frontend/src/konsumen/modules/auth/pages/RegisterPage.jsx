import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { ApiError, getErrorMessage } from '../../../shared/services/api';
function scorePassword(value) {
    if (value.length < 8)
        return { level: 'weak', label: 'Lemah' };
    let score = 0;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value))
        score += 1;
    if (/\d/.test(value))
        score += 1;
    if (/[^A-Za-z0-9]/.test(value))
        score += 1;
    if (value.length >= 12)
        score += 1;
    if (score >= 3)
        return { level: 'strong', label: 'Kuat' };
    if (score >= 2)
        return { level: 'medium', label: 'Sedang' };
    return { level: 'weak', label: 'Lemah' };
}
/** Halaman Daftar — formulir → akun langsung dibuat dan aktif → beranda. */
export default function RegisterPage() {
    const navigate = useNavigate();
    const { register } = useAuth();
    const { toast } = useToast();
    const [step, setStep] = useState('form');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [agree, setAgree] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const strength = scorePassword(password);
    const validateForm = () => {
        const next = {};
        if (name.trim().length < 3)
            next.name = 'Nama minimal 3 karakter.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
            next.email = 'Format email tidak valid.';
        const digits = phone.replace(/\D/g, '').replace(/^0+/, '').replace(/^62/, '');
        if (digits.length < 9 || digits.length > 13) {
            next.phone = 'Nomor WhatsApp harus 9-13 digit setelah +62.';
        }
        if (password.length < 8)
            next.password = 'Password minimal 8 karakter.';
        if (confirm !== password)
            next.confirm = 'Konfirmasi password tidak sama.';
        if (!agree)
            next.terms = 'Kamu harus menyetujui Syarat & Ketentuan.';
        return next;
    };
    const handleRegister = async (event) => {
        event.preventDefault();
        const nextErrors = validateForm();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0)
            return;
        setLoading(true);
        try {
            await register({ name: name.trim(), email: email.trim(), phone, password });
            toast('Akun berhasil dibuat. Selamat datang di NaviBiz!', 'success');
            setStep('success');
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
    const handleBack = () => {
        navigate('/pilih-peran');
    };
    return (<div className="page auth-page">
      {step !== 'success' && (<header className="auth-top auth-top--row">
          <button type="button" className="auth-back" aria-label="Kembali" onClick={handleBack}>
            <Icon name="arrow_back" size={22}/>
          </button>
          {step === 'form' && <h1 className="auth-top__title">Buat Akun Baru</h1>}
        </header>)}

      {step === 'form' && (<main className="auth">
          <div className="auth-progress" aria-hidden="true">
            <span className="is-active"/>
            <span />
          </div>

          <form className="auth__form" onSubmit={handleRegister} noValidate>
            <Input label="Nama Lengkap" icon="person" autoComplete="name" placeholder="cth: Budi Setiawan" value={name} onChange={(event) => {
                setName(event.target.value);
                setErrors((prev) => ({ ...prev, name: undefined, general: undefined }));
            }} error={errors.name} disabled={loading}/>
            <Input label="Alamat Email" icon="mail" type="email" autoComplete="email" placeholder="email@contoh.com" value={email} onChange={(event) => {
                setEmail(event.target.value);
                setErrors((prev) => ({ ...prev, email: undefined, general: undefined }));
            }} error={errors.email} disabled={loading}/>
            <Input label="Nomor WhatsApp" prefix="+62" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="812 3456 7890" value={phone} onChange={(event) => {
                setPhone(event.target.value.replace(/[^\d\s-]/g, ''));
                setErrors((prev) => ({ ...prev, phone: undefined, general: undefined }));
            }} error={errors.phone} disabled={loading}/>

            <div>
              <Input label="Password" icon="lock" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Minimal 8 karakter" value={password} onChange={(event) => {
                setPassword(event.target.value);
                setErrors((prev) => ({ ...prev, password: undefined, general: undefined }));
            }} error={errors.password} disabled={loading} trailing={<button type="button" aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowPassword((value) => !value)}>
                    <Icon name={showPassword ? 'visibility_off' : 'visibility'} size={20}/>
                  </button>}/>
              <div className={`password-strength password-strength--${strength.level}`}>
                <div className="password-strength__bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="password-strength__label">{strength.label}</span>
              </div>
            </div>

            <Input label="Konfirmasi Password" icon="lock" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Ulangi password" value={confirm} onChange={(event) => {
                setConfirm(event.target.value);
                setErrors((prev) => ({ ...prev, confirm: undefined, general: undefined }));
            }} error={errors.confirm} disabled={loading} trailing={<button type="button" aria-label={showConfirm ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowConfirm((value) => !value)}>
                  <Icon name={showConfirm ? 'visibility_off' : 'visibility'} size={20}/>
                </button>}/>

            <div className="auth-terms">
              <button type="button" role="checkbox" aria-checked={agree} aria-label="Setujui Syarat & Ketentuan dan Kebijakan Privasi" className={`auth-check${agree ? ' is-checked' : ''}${errors.terms ? ' auth-check--error' : ''}`} onClick={() => {
                setAgree((value) => !value);
                setErrors((prev) => ({ ...prev, terms: undefined }));
            }}>
                <Icon name="check" size={14} weight={600}/>
              </button>
              <p>
                Saya menyetujui{' '}
                <button type="button" className="auth__link" onClick={() => toast('Halaman Syarat & Ketentuan NaviBiz belum tersedia.')}>
                  Syarat &amp; Ketentuan
                </button>{' '}
                dan{' '}
                <button type="button" className="auth__link" onClick={() => toast('Halaman Kebijakan Privasi NaviBiz belum tersedia.')}>
                  Kebijakan Privasi
                </button>{' '}
                NaviBiz
              </p>
            </div>
            {errors.terms && (<p className="field-error" role="alert">
                <Icon name="error" size={14}/>
                {errors.terms}
              </p>)}

            {errors.general && (<p className="field-error" role="alert">
                <Icon name="error" size={14}/>
                {errors.general}
              </p>)}

            <Button type="submit" size="lg" block loading={loading}>
              Daftar Sekarang
            </Button>
          </form>

          <p className="auth__switch">
            Sudah punya akun?
            <Link to="/masuk" className="auth__switch-link">
              Masuk
            </Link>
          </p>
        </main>)}

      {step === 'success' && (<main className="auth auth--success">
          <div className="auth-success">
            <span className="auth-success__icon" aria-hidden="true">
              <Icon name="check_circle" size={52} filled/>
            </span>
            <h1 className="auth__title">Akun Berhasil Dibuat!</h1>
            <p className="auth__subtitle">
              Selamat datang di NaviBiz! Akun kamu sudah aktif dan siap digunakan untuk belanja dari UMKM
              lokal di sekitarmu.
            </p>
            <Button size="lg" block onClick={() => navigate('/beranda', { replace: true })}>
              Mulai Belanja
            </Button>
          </div>
        </main>)}
    </div>);
}
