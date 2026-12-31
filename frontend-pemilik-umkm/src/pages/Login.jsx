import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Store, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import api from '../services/api.js';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ wa: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onLogin = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      const result = response.data?.data || response.data;
      if (!result?.accessToken || !result?.user) throw new Error('Backend tidak mengembalikan sesi login.');
      localStorage.setItem('navibiz_token', result.accessToken);
      localStorage.setItem('navibiz_user', JSON.stringify({
        ...result.user,
        full_name: result.user.full_name || result.user.name || '',
        whatsapp_number: result.user.whatsapp_number || result.user.phone || '',
      }));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const message = err.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : (message || err.message || 'Login gagal.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-screen">
      <div className="login-header-new">
        <div className="login-logo-box">
          <Store size={24} strokeWidth={2.5} />
        </div>
        <div className="login-logo-text">NaviBiz</div>
      </div>

      <div className="auth-body">
        <h1 className="auth-title-new">Masuk ke Akun</h1>
        <p className="auth-subtitle-new">Kelola bisnis Anda dimanapun, kapanpun</p>

        <form onSubmit={onLogin}>
          {/* Nomor Telepon */}
          <div className="input-group-new">
            <label className="label-new">Nomor Telepon</label>
            <div className="wa-group-new">
              <div className="wa-prefix-new">+62</div>
              <input
                name="wa"
                className="wa-input-new"
                type="tel"
                placeholder="812 3456 7890"
                value={form.wa}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Email */}
          <div className="input-group-new">
            <label className="label-new">Alamat Email</label>
            <div className="input-wrapper-icon">
              <div className="input-icon-left-new">
                <Mail size={18} />
              </div>
              <input
                name="email"
                className="input-new input-with-icon-left"
                type="email"
                placeholder="email@toko.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Password */}
          <div className="input-group-new">
            <label className="label-new">Password</label>
            <div className="input-wrapper-icon">
              <div className="input-icon-left-new">
                <Lock size={18} />
              </div>
              <input
                name="password"
                className="input-new input-with-icon-left input-with-icon-right"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimal 8 karakter"
                value={form.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="input-icon-right-new"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div style={{ textAlign: 'right', marginTop: '8px' }}>
              <Link to="#" style={{ fontSize: '13px', color: '#2563EB', fontWeight: '500' }}>Lupa password?</Link>
            </div>
          </div>

          {error && <div className="field-error" style={{ textAlign: 'center', marginBottom: '16px' }}>{error}</div>}

          <button className="btn-primary-full" type="submit" disabled={loading} style={{ marginTop: '24px' }}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>

          <div className="divider-with-text">atau</div>

          <button type="button" className="btn-social-new">
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" width="20" height="20" />
            Masuk dengan Google
          </button>
        </form>

        <div className="auth-footer-link">
          Belum punya akun? <Link to="/register" style={{ color: '#2563EB', fontWeight: '700' }}>Daftar Sekarang</Link>
        </div>
      </div>
    </main>
  );
}
