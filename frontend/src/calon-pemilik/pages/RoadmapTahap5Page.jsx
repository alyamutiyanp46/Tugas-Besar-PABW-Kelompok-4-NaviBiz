import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  Sparkles,
  MessageCircle,
  Share2,
  Percent,
  PartyPopper,
  Package,
} from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Badge,
  Button,
  Input,
  Modal,
  LoadingState,
  ErrorState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

const PAYMENTS = [
  { id: 'qris', label: 'QRIS' },
  { id: 'tunai', label: 'Tunai' },
  { id: 'transfer', label: 'Transfer Bank' },
];

const PROMO_ICONS = {
  green: MessageCircle,
  blue: Share2,
  pink: Percent,
};

export function RoadmapTahap5Page() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [editTargetOpen, setEditTargetOpen] = useState(false);
  const [congratsOpen, setCongratsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getPersiapanBuka();
      setData(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat Tahap 5.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const togglePromo = (key) => {
    setData((prev) => ({
      ...prev,
      promos: prev.promos.map((p) => (p.key === key ? { ...p, active: !p.active } : p)),
    }));
  };

  const togglePayment = (id) => {
    setData((prev) => {
      const exists = prev.paymentMethods.includes(id);
      return {
        ...prev,
        paymentMethods: exists ? prev.paymentMethods.filter((x) => x !== id) : [...prev.paymentMethods, id],
      };
    });
  };

  const updateStock = (key, field, value) => {
    setData((prev) => ({
      ...prev,
      stockItems: prev.stockItems.map((s) =>
        s.key === key ? { ...s, [field]: Math.max(0, Number(value) || 0) } : s,
      ),
    }));
  };

  const handleComplete = async () => {
    setSaving(true);
    try {
      await calonPemilikService.savePersiapanBuka(data, true);
      setCongratsOpen(true);
    } catch (err) {
      setToast(err?.message || 'Gagal menyelesaikan Tahap 5.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpgrade = async () => {
    await calonPemilikService.upgradeToPemilik();
    setCongratsOpen(false);
    navigate('/profil');
  };

  const activePromosCount = (data?.promos || []).filter((p) => p.active).length;

  return (
    <AppContainer>
      <PageHeader title="Persiapan Buka" backTo="/roadmap" />

      <main className="nb-main-content">
        <div className="stack-2">
          <div className="row-between">
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-700)' }}>
              Tahap 5 dari 5
            </span>
            <span className="text-muted" style={{ fontWeight: 700 }}>Siap Peluncuran</span>
          </div>
          <div className="step-segments" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`step-segment ${n < 5 ? 'is-done' : 'is-active'}`} />
            ))}
          </div>
        </div>

        {loading && <LoadingState message="Memuat persiapan pembukaan..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadData} />}

        {!loading && !error && data && (
          <>
            {/* STOK AWAL */}
            <Card className="stack-3">
              <div className="row-between">
                <strong className="text-sm" style={{ color: 'var(--color-primary-700)' }}>Stok Awal</strong>
                <button type="button" className="auth-link" style={{ fontSize: 'var(--text-xs)' }} onClick={() => setEditTargetOpen(true)}>
                  Edit target
                </button>
              </div>
              <div className="row-center">
                <span className="smart-menu-card__icon tone-green" style={{ width: 34, height: 34 }}>
                  <Package size={16} />
                </span>
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--text-xs)' }}>Bahan Baku Utama</strong>
                  <span className="text-muted" style={{ fontSize: '10px' }}>Pantau ketercukupan sebelum grand opening</span>
                </div>
              </div>
              <div className="stack-3">
                {data.stockItems.map((s) => {
                  const pct = s.target > 0 ? Math.min(100, Math.round((s.current / s.target) * 100)) : 0;
                  const fillCls = pct >= 90 ? 'nb-progress-bar__fill--success' : pct <= 35 ? 'nb-progress-bar__fill--danger' : '';
                  return (
                    <div key={s.key} className="stack-2">
                      <div className="row-between">
                        <strong style={{ fontSize: 'var(--text-xs)' }}>{s.name}</strong>
                        <span className="text-muted" style={{ fontWeight: 700 }}>
                          {s.current}{s.unit}/{s.target}{s.unit}
                        </span>
                      </div>
                      <div className="nb-progress-bar" style={{ height: 6 }}>
                        <div className={`nb-progress-bar__fill ${fillCls}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* REKOMENDASI AI */}
            <Card variant="ai" className="stack-2">
              <div className="row-center" style={{ color: 'var(--color-ai-700)', fontSize: 'var(--text-xs)', fontWeight: 800 }}>
                <Sparkles size={15} /> REKOMENDASI AI
              </div>
              <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                {data.aiRecommendation}
              </p>
            </Card>

            {/* PROMOSI AWAL */}
            <Card className="stack-3">
              <strong className="text-sm" style={{ color: 'var(--color-primary-700)' }}>Promosi Awal</strong>
              {data.promos.map((promo) => {
                const Icon = PROMO_ICONS[promo.tone] || Sparkles;
                return (
                  <button
                    key={promo.key}
                    type="button"
                    className="check-row"
                    onClick={() => togglePromo(promo.key)}
                    style={{
                      alignItems: 'center',
                      padding: 10,
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${promo.active ? 'var(--color-primary-300)' : 'var(--color-border-subtle)'}`,
                      background: promo.active ? 'var(--color-primary-50)' : 'var(--color-bg-subtle)',
                    }}
                  >
                    <span className={`smart-menu-card__icon tone-${promo.tone}`} style={{ width: 34, height: 34, flexShrink: 0 }}>
                      <Icon size={16} />
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: 'var(--text-xs)' }}>{promo.title}</strong>
                      <span className="text-muted" style={{ fontSize: '11px' }}>{promo.description}</span>
                    </div>
                    <span className={`check-box ${promo.active ? 'is-checked' : ''}`}>
                      {promo.active && <Check size={13} strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </Card>

            {/* METODE PEMBAYARAN */}
            <Card className="stack-3">
              <strong className="text-sm" style={{ color: 'var(--color-primary-700)' }}>Metode Pembayaran</strong>
              {PAYMENTS.map((pm) => {
                const checked = data.paymentMethods.includes(pm.id);
                return (
                  <button
                    key={pm.id}
                    type="button"
                    className="check-row"
                    onClick={() => togglePayment(pm.id)}
                    style={{
                      alignItems: 'center',
                      padding: '12px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${checked ? 'var(--color-primary-400)' : 'var(--color-border)'}`,
                      background: checked ? 'var(--color-primary-50)' : 'var(--color-white)',
                    }}
                  >
                    <span className={`check-box ${checked ? 'is-checked' : ''}`}>
                      {checked && <Check size={14} strokeWidth={3} />}
                    </span>
                    <strong style={{ fontSize: 'var(--text-sm)' }}>{pm.label}</strong>
                  </button>
                );
              })}
            </Card>

            {/* RENCANA 7 HARI */}
            <Card className="stack-2">
              <strong className="text-sm" style={{ color: 'var(--color-primary-700)' }}>Rencana 7 Hari Pertama</strong>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hari</th>
                    <th>Fokus</th>
                    <th>Target</th>
                  </tr>
                </thead>
                <tbody>
                  {data.launchSchedule.map((row) => (
                    <tr key={row.hari}>
                      <td style={{ color: 'var(--color-primary-700)', fontWeight: 700 }}>{row.hari}</td>
                      <td>{row.fokus}</td>
                      <td>{row.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>

            <div className="stack-2">
              <Button variant="success" size="lg" fullWidth loading={saving} onClick={handleComplete}>
                Selesai
              </Button>
              <Button variant="outline" fullWidth onClick={() => navigate('/roadmap')}>
                Kembali
              </Button>
            </div>
          </>
        )}
      </main>

      <BottomNav />

      <Modal open={editTargetOpen} onClose={() => setEditTargetOpen(false)} title="Edit Target Stok">
        {data && (
          <div className="stack-3">
            {data.stockItems.map((s) => (
              <div key={s.key} className="mini-grid-2">
                <Input
                  label={`${s.name} (Saat ini)`}
                  type="number"
                  value={s.current}
                  onChange={(e) => updateStock(s.key, 'current', e.target.value)}
                />
                <Input
                  label={`Target (${s.unit})`}
                  type="number"
                  value={s.target}
                  onChange={(e) => updateStock(s.key, 'target', e.target.value)}
                />
              </div>
            ))}
            <Button variant="primary" fullWidth onClick={() => setEditTargetOpen(false)}>Simpan Target</Button>
          </div>
        )}
      </Modal>

      <Modal open={congratsOpen} onClose={() => setCongratsOpen(false)} hideClose>
        <div className="stack-4 text-center" style={{ alignItems: 'center' }}>
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-primary-50)',
              color: 'var(--color-primary-600)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <PartyPopper size={40} />
          </div>
          <Badge variant="ai">CONGRATS</Badge>
          <h2 className="m-0" style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--color-primary-700)' }}>
            Selamat! Usahamu Siap Diluncurkan
          </h2>
          <p className="text-muted m-0" style={{ lineHeight: 1.55 }}>
            Semua persiapan teknis dan operasional mencapai 100%. Kamu siap naik kelas menjadi Pemilik UMKM!
          </p>
          <div className="mini-grid-3 w-full">
            <div className="bplan-metric tone-blue">
              <span className="bplan-metric__label">PERSIAPAN</span>
              <span className="bplan-metric__value">5/5</span>
            </div>
            <div className="bplan-metric tone-ai">
              <span className="bplan-metric__label">PROMO</span>
              <span className="bplan-metric__value">{activePromosCount}</span>
            </div>
            <div className="bplan-metric tone-green">
              <span className="bplan-metric__label">SCORE</span>
              <span className="bplan-metric__value">{data?.score || 'A'}</span>
            </div>
          </div>
          <Button variant="primary" size="lg" fullWidth onClick={handleUpgrade}>
            Upgrade Sebagai Pemilik UMKM
          </Button>
          <Button variant="ghost" fullWidth onClick={() => navigate('/roadmap')}>
            Nanti Saja
          </Button>
        </div>
      </Modal>

      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
