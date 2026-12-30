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
  Modal,
  Badge,
} from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';
import { calonPemilikService } from '../services/calonPemilikService.js';
import { DAILY_TIPS } from '../services/mockData.js';
import { getInitials } from '../shared/utils/format.js';

const SMART_MENUS = [
  { label: 'B-Plan', icon: Briefcase, tone: 'blue', to: '/bplan' },
  { label: 'Roadmap', icon: Workflow, tone: 'pink', to: '/roadmap' },
  { label: 'Peta', icon: Map, tone: 'green', to: '/peta' },
  { label: 'Modal', icon: Wallet, tone: 'amber', to: '/modal' },
  { label: 'Forum', icon: Users, tone: 'sky', to: '/forum' },
  { label: 'AI Chat', icon: Bot, tone: 'ai', to: '/chat' },
];

function formatTodayId() {
  return new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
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

  const handleOpenNotifs = async () => {
    setNotifOpen(true);
    if (unreadCount > 0) {
      const updated = await calonPemilikService.markAllNotificationsRead();
      setNotifications(updated);
    }
  };

  return (
    <AppContainer>
      {/* HERO HEADER (gaya visual Figma Alya, konten & navigasi role Calon Pemilik UMKM) */}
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
            onClick={handleOpenNotifs}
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

            {/* MENU PINTAR (6 item role Calon Pemilik UMKM) */}
            <section className="stack-3" aria-label="Menu Pintar">
              <h2 className="section-title">Menu Pintar</h2>
              <div className="menu-grid-3">
                {SMART_MENUS.map(({ label, icon: Icon, tone, to }) => (
                  <button
                    key={label}
                    type="button"
                    className="smart-menu-card"
                    onClick={() => navigate(to)}
                  >
                    <span className={`smart-menu-card__icon tone-${tone}`}>
                      <Icon size={21} strokeWidth={2} />
                    </span>
                    <span className="smart-menu-card__label">{label}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* DARK STRATEGY BANNER */}
            <section className="dash-dark-banner" aria-label="Mulai susun strategi bisnis">
              <h3>Susun Strategi &amp; Model Bisnismu!</h3>
              <p>Bisnis sukses dimulai dari perencanaan yang matang. Mulai sekarang bersama panduan NaviBiz!</p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                <Button
                  variant="secondary"
                  size="sm"
                  pill
                  onClick={() => navigate('/roadmap')}
                >
                  Mulai
                </Button>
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

      <Modal open={notifOpen} onClose={() => setNotifOpen(false)} title="Notifikasi">
        <div className="stack-3">
          {notifications.map((item) => (
            <div key={item.id} className="bplan-info-box stack-2">
              <div className="row-between">
                <strong style={{ color: 'var(--color-text-primary)', fontSize: 'var(--text-sm)' }}>
                  {item.title}
                </strong>
                <Badge variant="neutral">{item.time}</Badge>
              </div>
              <p className="m-0">{item.body}</p>
            </div>
          ))}
        </div>
      </Modal>
    </AppContainer>
  );
}
