import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { Input } from '../../../shared/components/Field';
import { authService } from '../services/authService';
import { getErrorMessage } from '../../../shared/services/api';

/** Halaman Lupa Password — kirim link reset ke email lewat Supabase Auth. */
export default function ForgotPasswordPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        const trimmed = email.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setError('Format email tidak valid.');
            return;
        }
        setError('');
        setMessage('');
        setLoading(true);
        try {
            const result = await authService.forgotPassword(trimmed);
            setMessage(result?.message || 'Jika email terdaftar, link reset password sudah dikirim ke email tersebut.');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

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

        <h1 className="auth__title">Lupa Password</h1>
        <p className="auth__subtitle">
          Masukkan email akunmu. Kami akan mengirim link untuk membuat password baru.
        </p>

        {message ? (<div className="stack" style={{ gap: 14 }}>
            <p role="status" className="text-sm" style={{ lineHeight: 1.6, color: 'var(--color-success, #15803D)' }}>
              {message}
            </p>
            <p className="text-sm text-secondary" style={{ lineHeight: 1.6, margin: 0 }}>
              Cek kotak masuk atau folder spam. Setelah membuka link di email, kamu bisa membuat password baru.
            </p>
            <Button size="lg" block onClick={() => navigate('/masuk')}>
              Kembali ke Halaman Masuk
            </Button>
          </div>) : (<form className="auth__form" onSubmit={handleSubmit} noValidate>
            <Input label="Alamat Email" icon="mail" type="email" autoComplete="email" placeholder="email@contoh.com"
              value={email} onChange={(event) => { setEmail(event.target.value); setError(''); }} error={error} disabled={loading}/>
            <Button type="submit" size="lg" block loading={loading}>
              Kirim Link Reset
            </Button>
          </form>)}

        {!message && (<p className="auth__switch">
            Ingat passwordmu?
            <Link to="/masuk" className="auth__switch-link">
              Masuk
            </Link>
          </p>)}
      </main>
    </div>);
}
