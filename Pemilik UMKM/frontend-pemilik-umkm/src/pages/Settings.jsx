import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Store, Clock, HelpCircle, FileText, Info, ChevronRight, ChevronDown,
  Edit2, Phone, LogOut, Headset, Mail, X,
} from 'lucide-react';
import BottomNav from '../components/BottomNav';
import PageShell from '../components/PageShell.jsx';
import { sendReport } from '../services/reportService.js';
import '../styles/settings.css';

const REPORT_CATEGORIES = [
  ['bug', 'Bug / aplikasi error'],
  ['complaint', 'Keluhan layanan'],
  ['suggestion', 'Saran perbaikan'],
  ['other', 'Lainnya'],
];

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
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [profileForm, setProfileForm] = useState({ full_name: '', email: '', whatsapp_number: '' });
  const [openTime, setOpenTime] = useState('07:00');
  const [closeTime, setCloseTime] = useState('22:00');
  const [now, setNow] = useState(() => new Date());
  const [reportForm, setReportForm] = useState({ reporterName: '', reporterEmail: '', category: 'bug', subject: '', message: '' });
  const [reportState, setReportState] = useState({ sending: false, error: '', success: '' });

  useEffect(() => {
    if (editor === 'help') {
      const currentUser = readJson('navibiz_user', {});
      setReportForm((prev) => ({
        ...prev,
        reporterName: currentUser.full_name || currentUser.name || prev.reporterName,
        reporterEmail: currentUser.email || prev.reporterEmail,
      }));
    }
  }, [editor]);

  const submitReport = async (event) => {
    event.preventDefault();
    setReportState({ sending: true, error: '', success: '' });
    try {
      const currentUser = readJson('navibiz_user', {});
      await sendReport({
        ...reportForm,
        reporterRole: 'pemilik_umkm',
        reporterPhone: currentUser.whatsapp_number || currentUser.phone || undefined,
        pageUrl: typeof window !== 'undefined' ? window.location.hash || window.location.pathname : undefined,
      });
      setReportState({ sending: false, error: '', success: 'Laporan terkirim. Tim NaviBiz akan meninjaunya.' });
      setReportForm((prev) => ({ ...prev, subject: '', message: '' }));
    } catch (error) {
      setReportState({ sending: false, error: error.message || 'Gagal mengirim laporan.', success: '' });
    }
  };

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

  const logout = () => {
    localStorage.removeItem('navibiz_token');
    localStorage.removeItem('navibiz_user');
    setConfirmLogout(false);
    navigate('/login', { replace: true });
  };

  const faqs = [
    {
      question: 'Bagaimana cara menambahkan produk baru?',
      answer: 'Buka menu Produk atau Stok, tekan tombol tambah produk, lalu isi nama, harga, stok awal, dan informasi produk lainnya. Simpan untuk menambahkannya ke daftar produk toko.',
    },
    {
      question: 'Bagaimana cara mencatat penjualan?',
      answer: 'Buka menu Kasir, pilih produk dan jumlahnya, lalu simpan transaksi. Penjualan tersimpan pada riwayat transaksi dan digunakan dalam ringkasan keuangan.',
    },
    {
      question: 'Bagaimana cara memperbarui stok produk?',
      answer: 'Buka menu Stok, pilih produk yang ingin diperbarui, lalu gunakan aksi restock untuk menambahkan jumlah stok.',
    },
    {
      question: 'Di mana saya melihat laporan keuangan?',
      answer: 'Buka menu Laporan untuk melihat pendapatan, pengeluaran, dan laba berdasarkan periode harian, mingguan, atau bulanan.',
    },
    {
      question: 'Bagaimana cara mengubah informasi toko?',
      answer: 'Buka Pengaturan, pilih Profil Toko, ubah informasi yang diperlukan, lalu tekan Simpan Perubahan.',
    },
  ];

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
        </form>
        <BottomNav />
      </PageShell>
    );
  }

  if (editor === 'help') {
    return (
      <PageShell title="Pusat Bantuan" showBack onBack={() => setEditor('')} showBottomNav={false}>
        <div className="help-card">
          <div className="help-card-heading">
            <span className="help-icon"><Headset size={20} /></span>
            <span><strong>Ada yang bisa kami bantu?</strong><small>Pertanyaan yang sering diajukan</small></span>
          </div>
          <div className="help-faq-list">
            {faqs.map((faq, index) => (
              <div className="help-faq" key={faq.question}>
                <button type="button" className="help-faq-question" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? -1 : index)}>
                  <span>{faq.question}</span><ChevronDown size={17} className={openFaq === index ? 'is-open' : ''} />
                </button>
                {openFaq === index && <p className="help-faq-answer">{faq.answer}</p>}
              </div>
            ))}
          </div>
        </div>
        <form className="help-card field-group" onSubmit={submitReport}>
          <strong style={{ display: 'block', fontSize: 15, marginBottom: 4 }}>Laporkan Masalah</strong>
          <p style={{ margin: '0 0 8px', color: '#6B7280', fontSize: 13, lineHeight: 1.5 }}>
            Kirim bug, keluhan, atau saran. Laporan masuk ke Admin &amp; Pemerintah NaviBiz.
          </p>
          <div>
            <label className="field-label" htmlFor="pemilik-report-name">Nama pelapor</label>
            <input id="pemilik-report-name" className="field-input" required value={reportForm.reporterName} onChange={(e) => setReportForm({ ...reportForm, reporterName: e.target.value })} />
          </div>
          <div>
            <label className="field-label" htmlFor="pemilik-report-email">Email</label>
            <input id="pemilik-report-email" className="field-input" type="email" required value={reportForm.reporterEmail} onChange={(e) => setReportForm({ ...reportForm, reporterEmail: e.target.value })} />
          </div>
          <div>
            <label className="field-label" htmlFor="pemilik-report-category">Kategori</label>
            <select id="pemilik-report-category" className="field-input" value={reportForm.category} onChange={(e) => setReportForm({ ...reportForm, category: e.target.value })}>
              {REPORT_CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>) }
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="pemilik-report-subject">Judul laporan</label>
            <input id="pemilik-report-subject" className="field-input" required maxLength={150} placeholder="Contoh: Stok tidak berubah setelah penjualan" value={reportForm.subject} onChange={(e) => setReportForm({ ...reportForm, subject: e.target.value })} />
          </div>
          <div>
            <label className="field-label" htmlFor="pemilik-report-message">Pesan</label>
            <textarea id="pemilik-report-message" className="field-input" required minLength={10} maxLength={3000} rows={4} placeholder="Jelaskan masalah atau saranmu..." value={reportForm.message} onChange={(e) => setReportForm({ ...reportForm, message: e.target.value })} style={{ height: 'auto', paddingTop: 10, paddingBottom: 10, resize: 'vertical' }} />
          </div>
          {reportState.error && <p role="alert" style={{ margin: 0, color: '#C53030', fontSize: 13 }}>{reportState.error}</p>}
          {reportState.success && <p role="status" style={{ margin: 0, color: '#15803D', fontSize: 13 }}>{reportState.success}</p>}
          <button className="btn-primary-full" type="submit" disabled={reportState.sending}>{reportState.sending ? 'Mengirim...' : 'Kirim Laporan'}</button>
        </form>
        <div className="help-card help-contact-card">
          <strong>Masih butuh bantuan?</strong>
          <p>Hubungi tim dukungan NaviBiz melalui kanal berikut.</p>
          <a className="help-contact-button primary" href="mailto:support@navibiz.id"><Mail size={17} /> Email Dukungan</a>
        </div>
        {notice && <p className="settings-notice" role="status">{notice}</p>}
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
          <button className="set-list-item set-clickable" onClick={() => { setOpenFaq(0); setEditor('help'); }}><span className="set-list-icon-wrapper bg-blue-light"><HelpCircle size={18} color="#3B82F6" /></span><span className="set-list-content"><span className="set-list-name">Bantuan & FAQ</span><span className="set-list-sub">Jawaban untuk pertanyaan seputar NaviBiz</span></span><ChevronRight size={18} color="#9CA3AF" /></button>
          <div className="set-list-item"><span className="set-list-icon-wrapper bg-blue-light"><FileText size={18} color="#3B82F6" /></span><span className="set-list-content"><span className="set-list-name">Syarat & Privasi</span></span></div>
          <div className="set-list-item"><span className="set-list-icon-wrapper bg-gray-light"><Info size={18} color="#6B7280" /></span><span className="set-list-content"><span className="set-list-name">Versi Aplikasi</span><span className="set-list-sub">NaviBiz · Mode penyimpanan lokal</span></span></div>
        </div>
      </div>

      <button type="button" className="set-logout-btn" onClick={() => setConfirmLogout(true)}><LogOut size={18} /> Keluar dari Akun</button>
      {notice && <p className="settings-notice" role="status">{notice}</p>}
      <BottomNav />
      {confirmLogout && (
        <div className="settings-modal-backdrop logout-backdrop">
          <section className="settings-modal logout-dialog" role="alertdialog" aria-modal="true" aria-labelledby="logout-title" aria-describedby="logout-description">
            <div className="logout-dialog-handle" aria-hidden="true" />
            <div className="settings-modal-header"><h2 id="logout-title">Keluar dari NaviBiz?</h2><button type="button" className="settings-modal-close" aria-label="Batal keluar" onClick={() => setConfirmLogout(false)}><X size={20} /></button></div>
            <p id="logout-description">Kamu perlu masuk kembali untuk melihat data toko dan laporanmu.</p>
            <div className="logout-dialog-actions">
              <button type="button" className="logout-cancel" onClick={() => setConfirmLogout(false)}>Batal</button>
              <button type="button" className="logout-confirm" onClick={logout}><LogOut size={16} /> Keluar</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}





