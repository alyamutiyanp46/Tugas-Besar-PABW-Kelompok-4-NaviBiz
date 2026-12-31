import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Store, MessageCircle, Clock, HelpCircle, FileText, Info,
  ChevronRight, Edit2, Phone,
} from 'lucide-react';
import BottomNav from '../components/BottomNav';
import PageShell from '../components/PageShell.jsx';
import '../styles/settings.css';

const readJson = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
};

export default function Settings() {
  const navigate = useNavigate();
  const [store, setStore] = useState(() => readJson('navibiz_store', {}));
  const [user, setUser] = useState(() => readJson('navibiz_user', {}));
  const [editor, setEditor] = useState('');
  const [notice, setNotice] = useState('');
  const [profileForm, setProfileForm] = useState({ full_name: '', email: '', whatsapp_number: '' });
  const [openTime, setOpenTime] = useState('07:00');
  const [closeTime, setCloseTime] = useState('22:00');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const nextUser = readJson('navibiz_user', {});
    const nextStore = readJson('navibiz_store', {});
    setUser(nextUser);
    setStore(nextStore);
    const match = String(nextStore.operating_hours || '07:00 - 22:00').match(/([01]\d|2[0-3]):([0-5]\d)\s*-\s*([01]\d|2[0-3]):([0-5]\d)/);
    if (match) { setOpenTime(`${match[1]}:${match[2]}`); setCloseTime(`${match[3]}:${match[4]}`); }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const openProfileEditor = () => {
    setProfileForm({
      full_name: user.full_name || user.name || '',
      email: user.email || '',
      whatsapp_number: user.whatsapp_number || user.phone || '',
    });
    setEditor('profile');
  };

  const saveProfile = (event) => {
    event.preventDefault();
    const updatedUser = {
      ...user,
      full_name: profileForm.full_name.trim(),
      name: profileForm.full_name.trim(),
      email: profileForm.email.trim().toLowerCase(),
      whatsapp_number: profileForm.whatsapp_number.trim(),
      phone: profileForm.whatsapp_number.trim(),
    };
    localStorage.setItem('navibiz_user', JSON.stringify(updatedUser));
    const accounts = readJson('navibiz_demo_accounts', []);
    const updatedAccounts = accounts.map((account) => account.id === user.id
      ? { ...account, full_name: updatedUser.full_name, email: updatedUser.email, whatsapp_number: updatedUser.whatsapp_number }
      : account);
    if (accounts.length) localStorage.setItem('navibiz_demo_accounts', JSON.stringify(updatedAccounts));
    setUser(updatedUser);
    setEditor('');
    setNotice('Perubahan akun tersimpan di perangkat ini.');
    window.setTimeout(() => setNotice(''), 2500);
  };

  const saveHours = (event) => {
    event.preventDefault();
    const updatedStore = { ...store, operating_hours: `${openTime} - ${closeTime}` };
    localStorage.setItem('navibiz_store', JSON.stringify(updatedStore));
    setStore(updatedStore);
    setEditor('');
    setNotice('Jam operasional tersimpan di perangkat ini.');
    window.setTimeout(() => setNotice(''), 2500);
  };

  const name = user.full_name || user.name || 'Akun NaviBiz';
  const [openHour, openMinute] = openTime.split(':').map(Number);
  const [closeHour, closeMinute] = closeTime.split(':').map(Number);
  const currentParts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const currentHour = Number(currentParts.find((part) => part.type === 'hour')?.value || 0);
  const currentMinute = Number(currentParts.find((part) => part.type === 'minute')?.value || 0);
  const currentMinutes = currentHour * 60 + currentMinute;
  const openMinutes = openHour * 60 + openMinute;
  const closeMinutes = closeHour * 60 + closeMinute;
  const isOpen = openMinutes === closeMinutes
    ? true
    : openMinutes < closeMinutes
      ? currentMinutes >= openMinutes && currentMinutes < closeMinutes
      : currentMinutes >= openMinutes || currentMinutes < closeMinutes;
  const clockLabel = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(now);
  const hoursLabel = `${openTime} - ${closeTime}`;

  if (editor === 'profile') {
    return (
      <PageShell title="Edit Akun" subtitle="Ubah informasi akun" showBack onBack={() => setEditor('')} showBottomNav={false}>
        <form onSubmit={saveProfile} className="field-group">
          <div><label className="field-label">Nama lengkap</label><input className="field-input" required value={profileForm.full_name} onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })} /></div>
          <div><label className="field-label">Email</label><input className="field-input" required type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} /></div>
          <div><label className="field-label">Nomor telepon</label><input className="field-input" required type="tel" value={profileForm.whatsapp_number} onChange={(e) => setProfileForm({ ...profileForm, whatsapp_number: e.target.value })} /></div>
          <p style={{ color: '#6B7280', fontSize: 12, lineHeight: 1.5 }}>Perubahan disimpan di localStorage browser ini.</p>
          <button className="btn-primary-full" type="submit">Simpan Perubahan</button>
        </form>
        <BottomNav />
      </PageShell>
    );
  }

  if (editor === 'hours') {
    return (
      <PageShell title="Jam Operasional" subtitle="Atur jam buka dan tutup toko" showBack onBack={() => setEditor('')} showBottomNav={false}>
        <form onSubmit={saveHours} className="field-group">
          <div><label className="field-label">Jam buka</label><input className="field-input" required type="time" value={openTime} onChange={(e) => setOpenTime(e.target.value)} /></div>
          <div><label className="field-label">Jam tutup</label><input className="field-input" required type="time" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} /></div>
          <p style={{ color: '#6B7280', fontSize: 12, lineHeight: 1.5 }}>Jam sekarang {clockLabel} WIB. Status buka/tutup diperbarui otomatis berdasarkan jam operasional toko.</p>
          <button className="btn-primary-full" type="submit">Simpan Jam</button>
        </form>
        <BottomNav />
      </PageShell>
    );
  }

  return (
    <div className="phone-shell set-bg">
      <div className="set-header"><div className="set-title">Akun & Pengaturan</div></div>

      <div className="set-profile-card">
        <div className="set-profile-top">
          <div className="set-avatar">{name.slice(0, 2).toUpperCase()}</div>
          <div className="set-profile-info">
            <div className="set-profile-name">{name}</div>
            <div className="set-profile-role">{store.store_name || 'Profil toko belum diisi'} · Pemilik</div>
            <div className="set-profile-premium"><span className="premium-badge">Akun Pemilik</span></div>
          </div>
          <button className="set-edit-btn" onClick={openProfileEditor} aria-label="Edit akun"><Edit2 size={16} color="white" /></button>
        </div>
        <div className="set-profile-stats">
          <div className="set-stat-item"><div className="set-stat-val">{user.email ? 'Aktif' : '—'}</div><div className="set-stat-label">Akun</div></div>
          <div className="set-stat-item"><div className="set-stat-val">{store.store_name ? 'Siap' : '—'}</div><div className="set-stat-label">Toko</div></div>
          <div className="set-stat-item"><div className="set-stat-val">Lokal</div><div className="set-stat-label">Penyimpanan</div></div>
        </div>
      </div>

      <div className="set-section">
        <div className="set-section-title">TOKO & BISNIS</div>
        <div className="set-list-card">
          <button className="set-list-item set-clickable" onClick={() => navigate('/toko')}>
            <span className="set-list-icon-wrapper bg-blue-light"><Store size={18} color="#2563EB" /></span>
            <span className="set-list-content"><span className="set-list-name">Profil Toko</span><span className="set-list-sub">{store.store_name || 'Edit nama, alamat, kategori, dan telepon'}</span></span>
            <ChevronRight size={18} color="#9CA3AF" />
          </button>
          <button className="set-list-item set-clickable" onClick={openProfileEditor}>
            <span className="set-list-icon-wrapper bg-green-light"><Phone size={18} color="#10B981" /></span>
            <span className="set-list-content"><span className="set-list-name">Nomor Telepon & Akun</span><span className="set-list-sub">Edit nama, email, atau nomor telepon</span></span>
            <ChevronRight size={18} color="#9CA3AF" />
          </button>
          <button className="set-list-item set-clickable" onClick={() => { const match = String(store.operating_hours || '07:00 - 22:00').match(/([01]\d|2[0-3]):([0-5]\d)\s*-\s*([01]\d|2[0-3]):([0-5]\d)/); if (match) { setOpenTime(`${match[1]}:${match[2]}`); setCloseTime(`${match[3]}:${match[4]}`); } setEditor('hours'); }}>
            <span className="set-list-icon-wrapper bg-blue-light"><Clock size={18} color="#3B82F6" /></span>
            <span className="set-list-content"><span className="set-list-name">Jam Operasional</span><span className="set-list-sub">{isOpen ? 'Buka sekarang' : 'Tutup sekarang'} · {hoursLabel} · {clockLabel} WIB</span></span>
            <ChevronRight size={18} color="#9CA3AF" />
          </button>
        </div>
      </div>

      <div className="set-section">
        <div className="set-section-title">BANTUAN</div>
        <div className="set-list-card">
          <div className="set-list-item"><span className="set-list-icon-wrapper bg-blue-light"><HelpCircle size={18} color="#3B82F6" /></span><span className="set-list-content"><span className="set-list-name">Bantuan & FAQ</span></span></div>
          <a className="set-list-item set-clickable" href="mailto:support@navibiz.id"><span className="set-list-icon-wrapper bg-blue-light"><MessageCircle size={18} color="#3B82F6" /></span><span className="set-list-content"><span className="set-list-name">Hubungi Support</span><span className="set-list-sub">support@navibiz.id</span></span><ChevronRight size={18} color="#9CA3AF" /></a>
          <div className="set-list-item"><span className="set-list-icon-wrapper bg-blue-light"><FileText size={18} color="#3B82F6" /></span><span className="set-list-content"><span className="set-list-name">Syarat & Privasi</span></span></div>
          <div className="set-list-item"><span className="set-list-icon-wrapper bg-gray-light"><Info size={18} color="#6B7280" /></span><span className="set-list-content"><span className="set-list-name">Versi Aplikasi</span><span className="set-list-sub">NaviBiz · Mode penyimpanan lokal</span></span></div>
        </div>
      </div>

      {notice && <p className="settings-notice" role="status">{notice}</p>}
      <BottomNav />
    </div>
  );
}
