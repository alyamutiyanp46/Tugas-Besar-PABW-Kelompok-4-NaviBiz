import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HelpCircle,
  Settings,
  LogOut,
  Pencil,
  ChevronRight,
  PartyPopper,
  Star,
  Bell,
  FileText,
  Info,
  Rocket,
  ShieldCheck,
  Moon,
  Lock,
  MessageSquare,
  Compass,
  Shield,
} from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Badge,
  Button,
  Input,
  Modal,
  Toast,
} from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';
import { calonPemilikService } from '../services/calonPemilikService.js';
import { FAQ_ITEMS } from '../services/mockData.js';
import { getInitials } from '../shared/utils/format.js';

export function ProfilPage() {
  const navigate = useNavigate();
  const { user, setUser, logout } = useAuth();

  const [roadmap, setRoadmap] = useState({ currentStage: 3, completionPct: 60 });
  const [businessName, setBusinessName] = useState('Rencana Usaha');
  const [editOpen, setEditOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
  });
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' });
  const [prefs, setPrefs] = useState({
    notifRoadmap: true,
    notifForum: true,
    notifLegal: false,
    darkMode: false,
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    calonPemilikService
      .getRoadmapState()
      .then((rm) => setRoadmap(rm))
      .catch(() => {});
    calonPemilikService
      .getBusinessPlan()
      .then((bp) => {
        if (bp?.namaUsaha) setBusinessName(bp.namaUsaha);
      })
      .catch(() => {});
  }, []);

  const isUpgraded = user?.role === 'pemilik_umkm';
  const doneStages = Math.min(5, Math.max(0, (roadmap?.currentStage || 1) - 1));
  const joinedYear = (user?.joinedAt || '2025').slice(0, 4);

  const openEdit = () => {
    setEditForm({
      name: user?.name || '',
      phone: user?.phone || '',
      address: user?.address || '',
      city: user?.city || '',
    });
    setEditOpen(true);
  };

  const handleSaveProfile = async () => {
    if (!editForm.name.trim()) return;
    setSaving(true);
    try {
      const updated = await calonPemilikService.updateProfile(editForm);
      setUser(updated);
      setEditOpen(false);
      setToast('Profil berhasil diperbarui!');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = () => {
    if (!pwForm.current || pwForm.next.length < 8) {
      setToast('Password baru minimal 8 karakter.');
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      setToast('Konfirmasi password tidak cocok.');
      return;
    }
    setPwForm({ current: '', next: '', confirm: '' });
    setPasswordOpen(false);
    setToast('Password berhasil diperbarui (mode simulasi).');
  };

  const handleUpgrade = async () => {
    setSaving(true);
    try {
      const updated = await calonPemilikService.upgradeToPemilik();
      setUser(updated);
      setUpgradeOpen(false);
      setToast('Selamat! Akunmu kini Pemilik UMKM.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <AppContainer>
      {/* Header bersih persis Figma Alya ("Akun & Pengaturan") */}
      <PageHeader title="Akun & Pengaturan" hideBack />

      <main className="nb-main-content" style={{ gap: 16 }}>
        {/* ROYAL-BLUE GRADIENT PROFILE CARD — selaras persis Figma Alya */}
        <section className="profile-hero-card">
          <div className="row-between" style={{ position: 'relative', zIndex: 1, alignItems: 'center' }}>
            <div className="row-center" style={{ gap: 12, minWidth: 0 }}>
              <div className="profile-avatar-white">{getInitials(user?.name || 'A')}</div>
              <div style={{ minWidth: 0 }}>
                <h2
                  className="m-0"
                  style={{
                    fontSize: 'var(--text-lg)',
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {user?.name || 'Pengguna NaviBiz'}
                </h2>
                <p
                  className="m-0"
                  style={{
                    fontSize: 'var(--text-xs)',
                    opacity: 0.88,
                    marginTop: 2,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {businessName} · {isUpgraded ? 'Pemilik' : 'Calon Pemilik'}
                </p>
                <div className="row-center" style={{ gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                  <Badge variant="gold">
                    <Star size={10} fill="currentColor" />
                    {isUpgraded ? 'Pemilik UMKM' : 'Calon UMKM'}
                  </Badge>
                  <span style={{ fontSize: '10.5px', opacity: 0.82 }}>
                    Aktif sejak {joinedYear}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="nb-icon-btn nb-icon-btn--on-dark"
              onClick={openEdit}
              aria-label="Edit profil"
              style={{ width: 34, height: 34, flexShrink: 0 }}
            >
              <Pencil size={15} strokeWidth={2} />
            </button>
          </div>

          <div className="profile-stats-row" style={{ position: 'relative', zIndex: 1 }}>
            <div>
              <strong>{doneStages}/5</strong>
              <span>Tahap Selesai</span>
            </div>
            <div>
              <strong>{roadmap?.completionPct ?? 60}%</strong>
              <span>Progres Roadmap</span>
            </div>
            <div>
              <strong>{user?.city || 'ID'}</strong>
              <span>Lokasi</span>
            </div>
          </div>
        </section>

        {/* GROUP 1: BISNIS & AKUN */}
        <section>
          <p className="nb-section-label">Bisnis &amp; Akun</p>
          <div className="profile-group-card">
            <button type="button" className="profile-group-row" onClick={openEdit}>
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><Settings size={17} strokeWidth={1.8} /></span>
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 600 }}>Profil &amp; Akun</strong>
                  <span className="text-muted" style={{ fontSize: '11.5px' }}>
                    {user?.email || (user?.phone ? `+62 ${user.phone}` : 'Lengkapi data akun')}
                  </span>
                </div>
              </div>
              <ChevronRight size={16} color="var(--color-text-muted)" />
            </button>

            {!isUpgraded && (
              <button type="button" className="profile-group-row" onClick={() => setUpgradeOpen(true)}>
                <div className="row-center" style={{ gap: 12 }}>
                  <span className="profile-group-icon"><Rocket size={17} strokeWidth={1.8} /></span>
                  <div>
                    <strong style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 600 }}>Upgrade ke Pemilik UMKM</strong>
                    <span className="text-muted" style={{ fontSize: '11.5px' }}>Buka fitur operasional toko penuh</span>
                  </div>
                </div>
                <ChevronRight size={16} color="var(--color-text-muted)" />
              </button>
            )}

            <button type="button" className="profile-group-row" onClick={() => navigate('/bplan')}>
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><FileText size={17} strokeWidth={1.8} /></span>
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 600 }}>Mini Business Plan</strong>
                  <span className="text-muted" style={{ fontSize: '11.5px' }}>{businessName}</span>
                </div>
              </div>
              <ChevronRight size={16} color="var(--color-text-muted)" />
            </button>

            <button type="button" className="profile-group-row" onClick={() => navigate('/quiz')}>
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><Compass size={17} strokeWidth={1.8} /></span>
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 600 }}>Quiz Profil Bisnis</strong>
                  <span className="text-muted" style={{ fontSize: '11.5px' }}>Perbarui rekomendasi usahamu</span>
                </div>
              </div>
              <ChevronRight size={16} color="var(--color-text-muted)" />
            </button>
          </div>
        </section>

        {/* GROUP 2: NOTIFIKASI */}
        <section>
          <p className="nb-section-label">Notifikasi</p>
          <div className="profile-group-card">
            <label className="profile-group-row">
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><Bell size={17} strokeWidth={1.8} /></span>
                <strong style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Pengingat Progres Roadmap</strong>
              </div>
              <span className="nb-switch">
                <input
                  type="checkbox"
                  checked={prefs.notifRoadmap}
                  onChange={(e) => setPrefs((p) => ({ ...p, notifRoadmap: e.target.checked }))}
                />
                <span className="nb-switch__track"><span className="nb-switch__thumb" /></span>
              </span>
            </label>

            <label className="profile-group-row">
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><MessageSquare size={17} strokeWidth={1.8} /></span>
                <strong style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Notifikasi Balasan Forum</strong>
              </div>
              <span className="nb-switch">
                <input
                  type="checkbox"
                  checked={prefs.notifForum}
                  onChange={(e) => setPrefs((p) => ({ ...p, notifForum: e.target.checked }))}
                />
                <span className="nb-switch__track"><span className="nb-switch__thumb" /></span>
              </span>
            </label>

            <label className="profile-group-row">
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><ShieldCheck size={17} strokeWidth={1.8} /></span>
                <strong style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Alert Status Legalitas</strong>
              </div>
              <span className="nb-switch">
                <input
                  type="checkbox"
                  checked={prefs.notifLegal}
                  onChange={(e) => setPrefs((p) => ({ ...p, notifLegal: e.target.checked }))}
                />
                <span className="nb-switch__track"><span className="nb-switch__thumb" /></span>
              </span>
            </label>
          </div>
        </section>

        {/* GROUP 3: TAMPILAN & KEAMANAN (persis Figma Alya) */}
        <section>
          <p className="nb-section-label">Tampilan &amp; Keamanan</p>
          <div className="profile-group-card">
            <label className="profile-group-row">
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><Moon size={17} strokeWidth={1.8} /></span>
                <strong style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Mode Gelap</strong>
              </div>
              <span className="nb-switch">
                <input
                  type="checkbox"
                  checked={prefs.darkMode}
                  onChange={(e) => {
                    setPrefs((p) => ({ ...p, darkMode: e.target.checked }));
                    setToast('Preferensi mode gelap disimpan (segera hadir).');
                  }}
                />
                <span className="nb-switch__track"><span className="nb-switch__thumb" /></span>
              </span>
            </label>

            <button type="button" className="profile-group-row" onClick={() => setPasswordOpen(true)}>
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><Lock size={17} strokeWidth={1.8} /></span>
                <strong style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Ubah Password</strong>
              </div>
              <ChevronRight size={16} color="var(--color-text-muted)" />
            </button>

            <button
              type="button"
              className="profile-group-row"
              onClick={() => setToast('Keamanan 2 faktor akan aktif setelah integrasi Supabase Auth.')}
            >
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><Shield size={17} strokeWidth={1.8} /></span>
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 600 }}>Keamanan 2 Faktor</strong>
                  <span className="text-muted" style={{ fontSize: '11.5px' }}>Nonaktif</span>
                </div>
              </div>
              <ChevronRight size={16} color="var(--color-text-muted)" />
            </button>
          </div>
        </section>

        {/* GROUP 4: BANTUAN (persis Figma Alya) */}
        <section>
          <p className="nb-section-label">Bantuan</p>
          <div className="profile-group-card">
            <button type="button" className="profile-group-row" onClick={() => setHelpOpen(true)}>
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><HelpCircle size={17} strokeWidth={1.8} /></span>
                <strong style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Bantuan &amp; FAQ</strong>
              </div>
              <ChevronRight size={16} color="var(--color-text-muted)" />
            </button>

            <button
              type="button"
              className="profile-group-row"
              onClick={() => {
                navigator.clipboard?.writeText('navibizsupport@gmail.com');
                setToast('Email navibizsupport@gmail.com disalin!');
              }}
            >
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><MessageSquare size={17} strokeWidth={1.8} /></span>
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 600 }}>Hubungi Support</strong>
                  <span className="text-muted" style={{ fontSize: '11.5px' }}>navibizsupport@gmail.com</span>
                </div>
              </div>
              <ChevronRight size={16} color="var(--color-text-muted)" />
            </button>

            <button type="button" className="profile-group-row" onClick={() => setPrivacyOpen(true)}>
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><FileText size={17} strokeWidth={1.8} /></span>
                <strong style={{ fontSize: 'var(--text-base)', fontWeight: 600 }}>Syarat &amp; Privasi</strong>
              </div>
              <ChevronRight size={16} color="var(--color-text-muted)" />
            </button>

            <div className="profile-group-row" style={{ cursor: 'default' }}>
              <div className="row-center" style={{ gap: 12 }}>
                <span className="profile-group-icon"><Info size={17} strokeWidth={1.8} /></span>
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--text-base)', fontWeight: 600 }}>Versi Aplikasi</strong>
                  <span className="text-muted" style={{ fontSize: '11.5px' }}>v2.4.1 (Build 2026.06)</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LOGOUT */}
        <button type="button" className="profile-logout-btn" onClick={() => setLogoutOpen(true)}>
          <LogOut size={17} strokeWidth={2} />
          <span>Keluar dari Akun</span>
        </button>
      </main>

      <BottomNav />

      {/* EDIT PROFIL */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Profil">
        <div className="stack-3">
          <Input
            label="Nama Lengkap"
            required
            value={editForm.name}
            onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            label="Nomor WhatsApp"
            prefix="+62"
            value={editForm.phone}
            onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
          />
          <Input
            label="Kota"
            value={editForm.city}
            onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))}
          />
          <Input
            label="Alamat Usaha/Rumah"
            multiline
            rows={2}
            value={editForm.address}
            onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
          />
          <div className="mini-grid-2">
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Batal</Button>
            <Button variant="primary" loading={saving} onClick={handleSaveProfile}>Simpan</Button>
          </div>
        </div>
      </Modal>

      {/* UBAH PASSWORD */}
      <Modal open={passwordOpen} onClose={() => setPasswordOpen(false)} title="Ubah Password">
        <div className="stack-3">
          <Input
            label="Password Saat Ini"
            type="password"
            value={pwForm.current}
            onChange={(e) => setPwForm((p) => ({ ...p, current: e.target.value }))}
          />
          <Input
            label="Password Baru"
            type="password"
            placeholder="Minimal 8 karakter"
            value={pwForm.next}
            onChange={(e) => setPwForm((p) => ({ ...p, next: e.target.value }))}
          />
          <Input
            label="Konfirmasi Password Baru"
            type="password"
            value={pwForm.confirm}
            onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))}
          />
          <div className="mini-grid-2">
            <Button variant="secondary" onClick={() => setPasswordOpen(false)}>Batal</Button>
            <Button variant="primary" onClick={handleSavePassword}>Simpan</Button>
          </div>
        </div>
      </Modal>

      {/* UPGRADE */}
      <Modal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} title="Upgrade ke Pemilik UMKM">
        <div className="stack-4 text-center" style={{ alignItems: 'center' }}>
          <span className="smart-menu-card__icon tone-blue" style={{ width: 58, height: 58 }}>
            <PartyPopper size={26} />
          </span>
          <p className="text-sm m-0" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
            Dengan upgrade, kamu dapat membuka fitur operasional penuh seperti pencatatan penjualan, pesanan WhatsApp, stok, dan laporan keuangan.
          </p>
          <div className="mini-grid-3 w-full">
            <div className="bplan-metric tone-blue">
              <span className="bplan-metric__label">ROLE</span>
              <span className="bplan-metric__value" style={{ fontSize: 'var(--text-sm)' }}>Pemilik</span>
            </div>
            <div className="bplan-metric tone-green">
              <span className="bplan-metric__label">AKSES</span>
              <span className="bplan-metric__value" style={{ fontSize: 'var(--text-sm)' }}>Full</span>
            </div>
            <div className="bplan-metric tone-ai">
              <span className="bplan-metric__label">LEVEL</span>
              <span className="bplan-metric__value" style={{ fontSize: 'var(--text-sm)' }}>Pro</span>
            </div>
          </div>
          <Button variant="primary" fullWidth loading={saving} onClick={handleUpgrade}>
            Konfirmasi Upgrade
          </Button>
          <Button variant="ghost" fullWidth onClick={() => setUpgradeOpen(false)}>
            Nanti Saja
          </Button>
        </div>
      </Modal>

      {/* FAQ */}
      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="Bantuan & FAQ">
        <div className="stack-3">
          {FAQ_ITEMS.map((item) => (
            <div key={item.q} className="bplan-info-box stack-2">
              <strong style={{ color: 'var(--color-text-primary)', fontSize: 'var(--text-sm)' }}>{item.q}</strong>
              <p className="m-0">{item.a}</p>
            </div>
          ))}
        </div>
      </Modal>

      {/* SYARAT & PRIVASI */}
      <Modal open={privacyOpen} onClose={() => setPrivacyOpen(false)} title="Syarat & Privasi">
        <p className="text-sm m-0" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          NaviBiz menjaga kerahasiaan data rencana bisnis dan profil akunmu. Dokumen legalitas yang diunggah nantinya disimpan secara aman di Supabase Storage dengan akses privat per akun.
        </p>
      </Modal>

      {/* LOGOUT */}
      <Modal open={logoutOpen} onClose={() => setLogoutOpen(false)} title="Keluar dari Akun?">
        <div className="stack-4">
          <p className="text-sm m-0" style={{ color: 'var(--color-text-secondary)' }}>
            Kamu harus masuk kembali untuk mengakses rencana bisnis dan roadmap-mu.
          </p>
          <div className="mini-grid-2">
            <Button variant="secondary" onClick={() => setLogoutOpen(false)}>Batal</Button>
            <Button variant="danger" onClick={handleLogout}>Ya, Keluar</Button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
