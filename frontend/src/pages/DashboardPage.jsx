import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Workflow,
  Map,
  Wallet,
  Users,
  Bot,
  Lightbulb,
  ChevronRight,
  Star,
} from 'lucide-react';
import {
  AppContainer,
  BottomNav,
  Button,
  ProgressRing,
  FloatingAIChat,
  LoadingState,
  ErrorState,
  Badge,
} from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';
import { calonPemilikService } from '../services/calonPemilikService.js';
import { DAILY_TIPS } from '../services/mockData.js';
import { getInitials } from '../shared/utils/format.js';

const SMART_MENUS = [
  { label: 'Rencana Bisnis', hint: 'Ringkasan usahamu', icon: Briefcase, tone: 'blue', to: '/bplan' },
  { label: 'Hitung Modal', hint: 'Atur biaya usaha', icon: Wallet, tone: 'amber', to: '/modal' },
];

function formatTodayId() {
  return new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [plan, setPlan] = useState(null);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [rm, notifs] = await Promise.all([
        calonPemilikService.getRoadmapState(),
        calonPemilikService.getNotifications(),
      ]);
      setRoadmap(rm);
      setNotifications(notifs);
      // Ringkasan tambahan; kalau gagal, Beranda tetap tampil
      calonPemilikService.getBusinessPlan().then(setPlan).catch(() => {});
      calonPemilikService.getLegalDocs().then(setDocs).catch(() => {});
    } catch (err) {
      setError(err?.message || 'Gagal memuat beranda.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const firstName = (user?.name || 'Pengguna').split(' ')[0];
  const unreadCount = notifications.filter((n) => !n.read).length;
  const currentStage = roadmap?.currentStage || 1;
  const pct = Math.min(100, roadmap?.completionPct ?? 0);
  const activeRouteStage = currentStage > 5 ? 5 : currentStage;
  const dailyTip = DAILY_TIPS[new Date().getDate() % DAILY_TIPS.length];

  const rupiah = (n) => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
  const tone = { Disetujui: 'success', 'Menunggu verifikasi': 'warning', Ditolak: 'danger' };

  return (
    <AppContainer>
      {/* HERO HEADER */}
      <header className="dash-hero">
        <div className="dash-hero__row">
          <button
            type="button"
            className="dash-hero__user"
            onClick={() => navigate('/profil')}
          >
            <span className="dash-hero__avatar">{getInitials(user?.name || 'A')}</span>
            <span style={{ minWidth: 0 }}>
              <span className="dash-hero__date">{formatTodayId()}</span>
              <span className="dash-hero__greeting">Selamat datang, {firstName} 👋</span>
              <span className="dash-hero__meta">
                <Badge variant="gold">
                  <Star size={10} fill="currentColor" />
                  {user?.role === 'pemilik_umkm' ? 'Pemilik UMKM' : 'Calon UMKM'}
                </Badge>
              </span>
            </span>
          </button>

          <button
            type="button"
            className="nb-icon-btn nb-icon-btn--on-dark"
            onClick={() => navigate('/notifikasi')}
            aria-label={`Notifikasi${unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ''}`}
          >
            <Bell size={19} strokeWidth={2} />
            {unreadCount > 0 && <span className="dash-notif-dot" aria-hidden="true" />}
          </button>
        </div>
      </header>

      <main className="nb-main-content" style={{ paddingTop: 0 }}>
        {loading && (
          <div style={{ marginTop: -40 }}>
            <LoadingState message="Memuat progres bisnismu..." rows={3} />
          </div>
        )}

        {!loading && error && (
          <div style={{ marginTop: -36 }}>
            <ErrorState description={error} onRetry={loadData} />
          </div>
        )}

        {!loading && !error && (
          <>
            {/* PROGRESS CARD */}
            <section className="dash-progress-card" aria-label="Progres Roadmap Bisnis">
              <div style={{ minWidth: 0, flex: 1 }}>
                <span className="nb-section-label" style={{ margin: '0 0 4px', display: 'block' }}>
                  NaviBiz • Roadmap
                </span>
                <h2>
                  Progres
                  <br />
                  Roadmap Bisnis
                </h2>
                <p>
                  {currentStage > 5
                    ? 'Semua tahap sudah selesai! Siap meluncur.'
                    : `Selesaikan rencana hari ini — lanjut ke Tahap ${activeRouteStage}!`}
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  pill
                  rightIcon={<ChevronRight size={15} />}
                  onClick={() => navigate(`/roadmap/tahap/${activeRouteStage}`)}
                >
                  {currentStage > 5 ? 'Lihat Hasil' : `Lanjut Tahap ${activeRouteStage}`}
                </Button>
              </div>
              <ProgressRing percentage={pct} size={94} strokeWidth={9} />
            </section>

            {plan?.namaUsaha && (
              <button type="button" onClick={() => navigate('/bplan')} style={{ border: 0, textAlign: 'left', cursor: 'pointer', padding: 'var(--space-4)', borderRadius: 'var(--radius-xl)', background: 'var(--gradient-fab-pill)', color: 'var(--color-white)' }}>
                <span style={{ fontSize: 'var(--text-sm)', opacity: 0.85 }}>Usaha pilihanmu</span>
                <strong style={{ display: 'block', fontSize: 'var(--text-lg)' }}>{plan.namaUsaha}</strong>
                <span style={{ fontSize: 'var(--text-sm)' }}>
                  Modal alat {rupiah(plan.modalAwal)}{plan.bepBulan ? ` • Balik modal ± ${plan.bepBulan} bulan` : ''}
                </span>
              </button>
            )}

            <section className="stack-3" aria-label="Status dokumen">
              <h2 className="section-title">Status Dokumen</h2>
              <div className="mini-grid-2">
                {docs.filter((doc) => ['nib', 'npwp'].includes(doc.key)).map((doc) => (
                  <button key={doc.key} type="button" className="smart-menu-card" onClick={() => navigate('/roadmap/tahap/4')}>
                    <strong>{doc.key.toUpperCase()}</strong>
                    <Badge variant={tone[doc.status] || 'neutral'}>{doc.status}</Badge>
                  </button>
                ))}
              </div>
            </section>

            <section className="stack-3" aria-label="Alat bantu usaha">
              <h2 className="section-title">Alat Bantu</h2>
              <div className="mini-grid-2">
                {SMART_MENUS.map(({ label, hint, icon: Icon, tone: color, to }) => (
                  <button key={label} type="button" className="smart-menu-card" onClick={() => navigate(to)}>
                    <span className={`smart-menu-card__icon tone-${color}`}><Icon size={21} strokeWidth={2} /></span>
                    <span className="smart-menu-card__label">{label}</span>
                    <span className="text-muted" style={{ fontSize: '11.5px' }}>{hint}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* TIPS HARI INI */}
            <section className="dash-tip-card" aria-label="Tips Hari Ini">
              <span className="dash-tip-card__icon" aria-hidden="true">
                <Lightbulb size={18} strokeWidth={2.1} />
              </span>
              <div>
                <h3 className="dash-tip-card__title">Tips Hari Ini</h3>
                <p className="dash-tip-card__body">{dailyTip}</p>
              </div>
            </section>
          </>
        )}
      </main>

      <FloatingAIChat badge={1} />
      <BottomNav />
    </AppContainer>
  );
}