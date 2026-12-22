import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Lock, Rocket } from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Badge,
  Button,
  ProgressRing,
  LoadingState,
  ErrorState,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

const STAGES = [
  { id: 1, label: 'TAHAP 1', title: 'Ide dan Validasi', description: 'Mematangkan bisnis dan melakukan riset pasar awal untuk memastikan potensi keberhasilan.' },
  { id: 2, label: 'TAHAP 2', title: 'Hitung Modal', description: 'Menghitung kebutuhan modal awal, biaya operasional, dan proyeksi keuntungan bisnis Anda.' },
  { id: 3, label: 'TAHAP 3', title: 'Rencanakan Bisnis', description: 'Menyusun strategi pemasaran, operasional, dan rencana pengembangan jangka panjang.' },
  { id: 4, label: 'TAHAP 4', title: 'Legal dan Perizinan', description: 'Mengurus NIB, izin usaha, dan dokumen legalitas lainnya untuk keamanan bisnis.' },
  { id: 5, label: 'TAHAP 5', title: 'Persiapan Buka', description: 'Menyiapkan lokasi, stok barang, dan promosi pembukaan untuk peluncuran bisnis.' },
];

export function RoadmapPage() {
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRoadmap = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await calonPemilikService.getRoadmapState();
      setState(data);
    } catch (err) {
      setError(err?.message || 'Gagal memuat roadmap.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, []);

  const currentStage = state?.currentStage || 1;
  const doneCount = Math.min(5, Math.max(0, currentStage - 1));
  const pct = Math.round((doneCount / 5) * 100);

  return (
    <AppContainer>
      <PageHeader title="Roadmap" backTo="/dashboard" />

      <main className="nb-main-content">
        {loading && <LoadingState message="Memuat roadmap bisnismu..." rows={4} />}
        {!loading && error && <ErrorState description={error} onRetry={loadRoadmap} />}

        {!loading && !error && (
          <>
            <Card className="row-between" style={{ gap: 16 }}>
              <div>
                <h2 className="m-0" style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--color-primary-700)', lineHeight: 1.2 }}>
                  Roadmap
                  <br />
                  Bisnismu
                </h2>
                <p className="text-muted m-0" style={{ marginTop: 6, lineHeight: 1.45 }}>
                  {currentStage > 5
                    ? 'Selamat! Semua 5 tahap telah selesai.'
                    : `Selesaikan tahap hari ini — kamu sedang di Tahap ${currentStage}!`}
                </p>
              </div>
              <ProgressRing
                percentage={pct}
                size={88}
                strokeWidth={9}
                label={`${doneCount}/5`}
                sublabel="TAHAP"
              />
            </Card>

            <div className="roadmap-timeline">
              {STAGES.map((stage) => {
                const isDone = stage.id < currentStage;
                const isActive = stage.id === currentStage;
                const isLocked = stage.id > currentStage;
                const isLast = stage.id === 5;

                return (
                  <div key={stage.id} className="roadmap-row">
                    <div className={`roadmap-node ${isDone ? 'is-done' : isActive ? 'is-active' : 'is-locked'}`}>
                      {isDone && <Check size={20} strokeWidth={2.8} />}
                      {isActive && <Rocket size={18} strokeWidth={2.2} />}
                      {isLocked && <Lock size={16} strokeWidth={2.2} />}
                    </div>
                    {!isLast && <div className={`roadmap-connector ${isDone ? 'is-done' : ''}`} />}

                    <Card className={`roadmap-card stack-2 ${isLocked ? 'is-locked' : ''}`}>
                      <div className="row-between">
                        <span
                          style={{
                            fontSize: 'var(--text-2xs)',
                            fontWeight: 800,
                            color: isLocked ? 'var(--color-text-muted)' : 'var(--color-primary-600)',
                          }}
                        >
                          {stage.label}
                        </span>
                        <Badge variant={isDone ? 'success' : isActive ? 'warning' : 'neutral'}>
                          {isDone ? 'Selesai' : isActive ? 'On Progres' : 'Terkunci'}
                        </Badge>
                      </div>

                      <h3
                        className="m-0"
                        style={{
                          fontSize: 'var(--text-md)',
                          fontWeight: 800,
                          color: isLocked ? 'var(--color-text-muted)' : 'var(--color-text-primary)',
                        }}
                      >
                        {stage.title}
                      </h3>

                      <p className="text-muted m-0" style={{ lineHeight: 1.45 }}>
                        {stage.description}
                      </p>

                      {isActive && (
                        <Button
                          variant="primary"
                          fullWidth
                          size="sm"
                          onClick={() => navigate(`/roadmap/tahap/${stage.id}`)}
                          style={{ marginTop: 4, minHeight: 40 }}
                        >
                          Lanjutkan Sekarang
                        </Button>
                      )}
                      {isDone && (
                        <Button
                          variant="outline"
                          fullWidth
                          size="sm"
                          onClick={() => navigate(`/roadmap/tahap/${stage.id}`)}
                          style={{ marginTop: 4, minHeight: 40 }}
                        >
                          Lihat Detail
                        </Button>
                      )}
                      {isLocked && (
                        <Button
                          variant="secondary"
                          fullWidth
                          size="sm"
                          disabled
                          style={{ marginTop: 4, minHeight: 40 }}
                        >
                          Lihat Detail
                        </Button>
                      )}
                    </Card>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </main>

      <BottomNav />
    </AppContainer>
  );
}
