import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import api from '../services/api.js';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    whatsapp_number: '',
    kabupaten_kota: '',
    kecamatan: '',
    password: '',
    password_confirmation: '',
    agreed: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => setForm((prev) => ({ 
    ...prev, 
    [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value 
  }));

  const validate = () => {
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Nama lengkap wajib diisi.';
    if (!form.email.trim()) errs.email = 'Email wajib diisi.';
    if (!form.kabupaten_kota.trim()) errs.kabupaten_kota = 'Kabupaten/Kota wajib diisi.';
    if (!form.kecamatan.trim()) errs.kecamatan = 'Kecamatan wajib diisi.';
    if (!form.whatsapp_number.trim()) errs.whatsapp_number = 'Nomor telepon wajib diisi.';
    if (!form.password || form.password.length < 8) errs.password = 'Password minimal 8 karakter.';
    if (form.password !== form.password_confirmation) errs.password_confirmation = 'Konfirmasi password tidak cocok.';
    if (!form.agreed) errs.general = 'Anda harus menyetujui Syarat & Ketentuan.';
    return errs;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      const response = await api.post('/auth/register', {
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        whatsapp_number: form.whatsapp_number.trim(),
        kabupaten_kota: form.kabupaten_kota.trim(),
        kecamatan: form.kecamatan.trim(),
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      const result = response.data?.data || response.data;
      if (result?.requiresEmailConfirmation || !result?.accessToken) {
        throw new Error('Supabase meminta konfirmasi email. Untuk uji lokal, matikan Confirm email di Authentication → Sign In / Providers → Email, lalu daftar ulang.');
      }
      const user = result.user || {};
      localStorage.setItem('navibiz_token', result.accessToken);
      localStorage.setItem('navibiz_user', JSON.stringify({
        ...user,
        kabupaten_kota: form.kabupaten_kota.trim(),
        kecamatan: form.kecamatan.trim(),
        full_name: user.full_name || user.name || form.full_name.trim(),
        whatsapp_number: user.whatsapp_number || user.phone || form.whatsapp_number.trim(),
      }));
      navigate('/setup-store', { replace: true });
    } catch (err) {
      const apiMessage = err.response?.data?.message;
      setErrors({ general: (Array.isArray(apiMessage) ? apiMessage.join(' ') : apiMessage) || err.message || 'Registrasi gagal.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-screen">
      <div style={{ display: 'flex', alignItems: 'center', padding: '24px 24px 0', gap: '16px' }}>
        <button onClick={() => navigate('/role-selection')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <ArrowLeft size={20} color="#111827" />
        </button>
        <h1 className="auth-title-new" style={{ marginBottom: 0, fontSize: '20px' }}>Buat Akun</h1>
      </div>

      <div className="progress-container">
        <div className="progress-bar active" />
        <div className="progress-bar" />
        <div className="progress-bar" />
      </div>

      <div className="auth-body" style={{ paddingTop: '16px' }}>
        <form onSubmit={onSubmit}>
          {/* Nama Lengkap */}
          <div className="input-group-new">
            <label className="label-new">Nama Lengkap</label>
            <div className="input-wrapper-icon">
              <div className="input-icon-left-new"><User size={18} /></div>
              <input
                className="input-new input-with-icon-left"
                type="text"
                placeholder="cth: Sari Dewi Rahayu"
                value={form.full_name}
                onChange={set('full_name')}
              />
            </div>
            {errors.full_name && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.full_name}</div>}
          </div>

          {/* Email */}
          <div className="input-group-new">
            <label className="label-new">Alamat Email</label>
            <div className="input-wrapper-icon">
              <div className="input-icon-left-new"><Mail size={18} /></div>
              <input
                className="input-new input-with-icon-left"
                type="email"
                placeholder="email@toko.com"
                value={form.email}
                onChange={set('email')}
              />
            </div>
            {errors.email && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.email}</div>}
          </div>

          {/* Nomor Telepon */}
          <div className="input-group-new">
            <label className="label-new">Nomor Telepon</label>
            <div className="wa-group-new">
              <div className="wa-prefix-new">+62</div>
              <input
                className="wa-input-new"
                type="tel"
                placeholder="812 3456 7890"
                value={form.whatsapp_number}
                onChange={set('whatsapp_number')}
              />
            </div>
            {errors.whatsapp_number && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.whatsapp_number}</div>}
          </div>

          {/* Kabupaten/Kota */}
          <div className="input-group-new">
            <label className="label-new" htmlFor="register-city">Kabupaten/Kota</label>
            <input
              id="register-city"
              className="input-new"
              type="text"
              placeholder="cth: Kota Bandung"
              value={form.kabupaten_kota}
              onChange={set('kabupaten_kota')}
            />
            {errors.kabupaten_kota && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.kabupaten_kota}</div>}
          </div>

          {/* Kecamatan */}
          <div className="input-group-new">
            <label className="label-new" htmlFor="register-district">Kecamatan</label>
            <input
              id="register-district"
              className="input-new"
              type="text"
              placeholder="cth: Coblong"
              value={form.kecamatan}
              onChange={set('kecamatan')}
            />
            {errors.kecamatan && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.kecamatan}</div>}
          </div>

          {/* Password */}
          <div className="input-group-new">
            <label className="label-new">Password</label>
            <div className="input-wrapper-icon">
              <div className="input-icon-left-new"><Lock size={18} /></div>
              <input
                className="input-new input-with-icon-left input-with-icon-right"
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimal 8 karakter"
                value={form.password}
                onChange={set('password')}
              />
              <button
                type="button"
                className="input-icon-right-new"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <div className="weak-text">{errors.password}</div>}
            {!errors.password && form.password.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                <div style={{ flex: 1, height: '4px', borderRadius: '99px', background: form.password.length >= 8 ? '#10B981' : (form.password.length >= 6 ? '#F59E0B' : '#EF4444') }} />
                <div style={{ flex: 1, height: '4px', borderRadius: '99px', background: form.password.length >= 8 ? '#10B981' : (form.password.length >= 6 ? '#F59E0B' : '#E5E7EB') }} />
                <div style={{ flex: 1, height: '4px', borderRadius: '99px', background: form.password.length >= 8 ? '#10B981' : '#E5E7EB' }} />
                <small style={{ fontSize: '11px', color: form.password.length >= 8 ? '#10B981' : (form.password.length >= 6 ? '#F59E0B' : '#EF4444'), marginLeft: '4px', fontWeight: 'bold' }}>
                  {form.password.length >= 8 ? 'Kuat' : (form.password.length >= 6 ? 'Sedang' : 'Lemah')}
                </small>
              </div>
            )}
          </div>

          {/* Konfirmasi Password */}
          <div className="input-group-new">
            <label className="label-new">Konfirmasi Password</label>
            <div className="input-wrapper-icon">
              <div className="input-icon-left-new"><Lock size={18} /></div>
              <input
                className="input-new input-with-icon-left input-with-icon-right"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Ulangi password"
                value={form.password_confirmation}
                onChange={set('password_confirmation')}
              />
              <button
                type="button"
                className="input-icon-right-new"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password_confirmation && <div className="weak-text">{errors.password_confirmation}</div>}
          </div>

          <div className="checkbox-row">
            <input 
              type="checkbox" 
              className="checkbox-new" 
              id="agreed"
              checked={form.agreed}
              onChange={set('agreed')}
            />
            <label htmlFor="agreed" className="checkbox-label">
              Saya menyetujui <span style={{ color: '#2563EB', fontWeight: '600' }}>Syarat & Ketentuan</span> dan <span style={{ color: '#2563EB', fontWeight: '600' }}>Kebijakan Privasi</span> NaviBiz
            </label>
          </div>

          {errors.general && (
            <div className="field-error" style={{ marginBottom: '16px', textAlign: 'center' }}>{errors.general}</div>
          )}

          <button className="btn-primary-full" type="submit" disabled={loading}>
            {loading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="auth-footer-link">
          Sudah punya akun? <Link to="/login" style={{ color: '#2563EB', fontWeight: '700' }}>Masuk</Link>
        </div>
      </div>
    </main>
  );
}
