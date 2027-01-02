import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Field';
import { useToast } from '../../../shared/context/ToastContext';
import { authService } from '../services/authService';
import { ApiError, getErrorMessage } from '../../../shared/services/api';

const TOKEN_KEY = 'navibiz.reset_token';
const ERROR_KEY = 'navibiz.reset_error';

/** Halaman Reset Password — dibuka dari link email recovery Supabase. */
export default function ResetPasswordPage() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [token] = useState(() => {
        try { return window.sessionStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
    });
    const [linkError] = useState(() => {
        try { return window.sessionStorage.getItem(ERROR_KEY) || ''; } catch { return ''; }
    });
    const [form, setForm] = useState({ newPassword: '', newPassword_confirmation: '' });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const setField = (key) => (event) => {
        const value = event.target.value;
        setForm((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: undefined, general: undefined }));
    };

    const validate = () => {
        const next = {};
        if (form.newPassword.length < 8) next.newPassword = 'Password baru minimal 8 karakter.';
        if (form.newPassword !== form.newPassword_confirmation) {
            next.newPassword_confirmation = 'Konfirmasi password tidak cocok.';
        }
        return next;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const nextErrors = validate();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSaving(true);
        try {
            await authService.resetPassword({
                accessToken: token,
                newPassword: form.newPassword,
                newPassword_confirmation: form.newPassword_confirmation,
            });
            try {
                window.sessionStorage.removeItem(TOKEN_KEY);
                window.sessionStorage.removeItem(ERROR_KEY);
            } catch { /* abaikan */ }
            toast('Password berhasil direset. Silakan masuk dengan password baru.', 'success');
            navigate('/masuk', { replace: true });
        } catch (error) {
            if (error instanceof ApiError && error.fieldErrors) {
                setErrors({ ...error.fieldErrors, general: getErrorMessage(error) });
            } else {
                setErrors({ general: getErrorMessage(error) });
            }
            toast(getErrorMessage(error), 'error');
        } finally {
            setSaving(false);
        }
    };

    const invalidLink = !token || Boolean(linkError);

    return (<div className="page auth-page">
      <header className="auth-top">
        <button type="button" className="auth-back" aria-label="Kembali" onClick={() => navigate('/masuk')}>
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

        <h1 className="auth__title">Buat Password Baru</h1>

        {invalidLink ? (<div className="stack" style={{ gap: 14 }}>
            <p role="alert" className="text-sm" style={{ lineHeight: 1.6, color: 'var(--color-danger, #C53030)', margin: 0 }}>
              {linkError || 'Link reset password tidak valid atau sudah kedaluwarsa.'}
            </p>
            <Link to="/lupa-password" className="btn btn--primary btn--lg btn--block">
              Minta Link Reset Baru
            </Link>
          </div>) : (<form className="auth__form" onSubmit={handleSubmit} noValidate>
            <p className="auth__subtitle" style={{ margin: 0 }}>
              Masukkan password baru untuk akun NaviBiz kamu.
            </p>
            <Input label="Password Baru" icon="lock" type="password" autoComplete="new-password" placeholder="Minimal 8 karakter"
              value={form.newPassword} onChange={setField('newPassword')} error={errors.newPassword} disabled={saving}/>
            <Input label="Konfirmasi Password Baru" icon="lock" type="password" autoComplete="new-password" placeholder="Ulangi password baru"
              value={form.newPassword_confirmation} onChange={setField('newPassword_confirmation')} error={errors.newPassword_confirmation} disabled={saving}/>

            {errors.general && (<p className="field-error" role="alert">
                <Icon name="error" size={14}/>
                {errors.general}
              </p>)}

            <Button type="submit" size="lg" block loading={saving}>
              Simpan Password Baru
            </Button>
          </form>)}
      </main>
    </div>);
}
