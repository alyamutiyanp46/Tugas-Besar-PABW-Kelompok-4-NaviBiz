import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Store,
  Truck,
  Building2,
  MessageCircle,
  Instagram,
  ShoppingBag,
  Megaphone,
  Users,
  Settings,
  Wallet,
  Sparkles,
  AlertTriangle,
  Download,
  Share2,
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
import { formatRupiahShort } from '../shared/utils/format.js';

const CHANNELS = [
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, tone: 'green' },
  { id: 'instagram', label: 'Instagram/TikTok', icon: Instagram, tone: 'pink' },
  { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag, tone: 'amber' },
  { id: 'word_of_mouth', label: 'Mulut ke Mulut', icon: Megaphone, tone: 'blue' },
];

export function RoadmapTahap3Page() {
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [subStep, setSubStep] = useState(1); // 1, 2, 3, 4(summary)
  const [legalWarnOpen, setLegalWarnOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getBusinessPlan();
      setPlan(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat Tahap 3.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const update = (key, val) => setPlan((prev) => ({ ...prev, [key]: val }));

  const toggleChannel = (id) => {
    setPlan((prev) => {
      const exists = (prev.saluranUtama || []).includes(id);
      return {
        ...prev,
        saluranUtama: exists ? prev.saluranUtama.filter((c) => c !== id) : [...(prev.saluranUtama || []), id],
      };
    });
  };

  const handleSaveToSummary = async () => {
    setSaving(true);
    try {
      await calonPemilikService.saveBusinessPlan(plan, false);
      setSubStep(4);
    } catch (err) {
      setToast(err?.message || 'Gagal menyimpan rencana bisnis.');
    } finally {
      setSaving(false);
    }
  };

  const handleGoTahap4 = async () => {
    await calonPemilikService.saveBusinessPlan(plan, true);
    setLegalWarnOpen(false);
    navigate('/roadmap/tahap/4');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: `Business Plan - ${plan.namaUsaha}`, text: plan.tagline }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(`${plan.namaUsaha} — ${plan.tagline}`);
      setToast('Ringkasan Business Plan disalin!');
    }
  };

  return (
    <AppContainer>
      <PageHeader
        title="Rencanakan Bisnis"
        onBack={() => (subStep > 1 && subStep <= 3 ? setSubStep(subStep - 1) : navigate('/roadmap'))}
      />

      <main className="nb-main-content">
        <div className="stack-2">
          <div className="row-between">
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-700)' }}>
              Tahap 3 dari 5
            </span>
            <span className="text-muted" style={{ fontWeight: 700 }}>60% Selesai</span>
          </div>
          <div className="step-segments" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`step-segment ${n < 3 ? 'is-done' : n === 3 ? 'is-active' : ''}`} />
            ))}
          </div>
          {subStep <= 3 && (
            <>
              <div style={{ textAlign: 'right', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-600)' }}>
                {subStep}/3
              </div>
              <div className="nb-progress-bar" style={{ height: 5 }}>
                <div className="nb-progress-bar__fill" style={{ width: `${(subStep / 3) * 100}%` }} />
              </div>
            </>
          )}
        </div>

        {loading && <LoadingState message="Memuat formulir rencana bisnis..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadData} />}

        {!loading && !error && plan && subStep === 1 && (
          <div className="stack-4">
            <div className="row-center">
              <span className="section-step-badge">1</span>
              <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>Kenalkan Usahamu</h2>
            </div>

            <Card className="stack-4">
              <strong className="text-sm">Identitas Usaha</strong>
              <Input
                label="Nama Usaha"
                required
                placeholder="Dapur Bunda Sari"
                value={plan.namaUsaha}
                onChange={(e) => update('namaUsaha', e.target.value)}
              />
              <Input
                label="Tagline (Opsional)"
                placeholder="Lezat, Sehat, Hemat"
                value={plan.tagline}
                onChange={(e) => update('tagline', e.target.value)}
              />
              <div className="stack-2">
                <span className="nb-label">Jenis Usaha</span>
                <div className="nb-chip-group">
                  {[
                    { id: 'produk', label: 'Jual Produk' },
                    { id: 'jasa', label: 'Jual Jasa' },
                    { id: 'keduanya', label: 'Keduanya' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`nb-chip nb-chip--soft ${plan.jenisUsaha === opt.id ? 'is-active' : ''}`}
                      onClick={() => update('jenisUsaha', opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="stack-2">
                <span className="nb-label">Kategori Bisnis</span>
                <div className="nb-chip-group">
                  {[...new Set(['Kuliner', 'Fashion', 'Kecantikan', 'Jasa', 'Retail', plan.kategoriBisnis].filter(Boolean))].map((kat) => (
                    <button
                      key={kat}
                      type="button"
                      className={`nb-chip nb-chip--soft ${plan.kategoriBisnis === kat ? 'is-active' : ''}`}
                      onClick={() => update('kategoriBisnis', kat)}
                    >
                      {kat}
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            <div className="mini-grid-2">
              <Button variant="outline" onClick={() => navigate('/roadmap')}>Kembali</Button>
              <Button variant="primary" disabled={!plan.namaUsaha.trim()} onClick={() => setSubStep(2)}>
                Lanjut sesi 3.2
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && plan && subStep === 2 && (
          <div className="stack-4">
            <div className="row-center">
              <span className="section-step-badge">2</span>
              <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>
                Jualan ke Siapa &amp; Gimana Caranya?
              </h2>
            </div>

            <Card className="stack-4">
              <div className="stack-2">
                <span className="nb-label">Kamu jual ke siapa?</span>
                <div className="nb-chip-group">
                  {[
                    { id: 'b2c', label: 'Perorangan (B2C)' },
                    { id: 'b2b', label: 'Bisnis/Toko (B2B)' },
                    { id: 'keduanya', label: 'Keduanya' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`nb-chip nb-chip--soft ${plan.targetModel === opt.id ? 'is-active' : ''}`}
                      onClick={() => update('targetModel', opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="stack-2">
                <span className="nb-label">Bagaimana cara jualnya?</span>
                <div className="nb-chip-group">
                  {[
                    { id: 'online', label: 'Online' },
                    { id: 'offline', label: 'Offline' },
                    { id: 'keduanya', label: 'Keduanya' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`nb-chip nb-chip--soft ${plan.caraJualMode === opt.id ? 'is-active' : ''}`}
                      onClick={() => update('caraJualMode', opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="stack-2">
                <span className="nb-label">Jual langsung atau titip jual?</span>
                <div className="nb-chip-group">
                  {[
                    { id: 'sendiri', label: 'Jual Sendiri' },
                    { id: 'titip', label: 'Titip ke Warung/Toko' },
                    { id: 'keduanya', label: 'Keduanya' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`nb-chip nb-chip--soft ${plan.distribusiMode === opt.id ? 'is-active' : ''}`}
                      onClick={() => update('distribusiMode', opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="stack-2">
                <span className="nb-label">Gimana caramu cari pelanggan pertama?</span>
                <div className="mini-grid-2">
                  {CHANNELS.map(({ id, label, icon: Icon, tone }) => {
                    const active = (plan.saluranUtama || []).includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`select-tile ${active ? 'is-active' : ''}`}
                        style={{ minHeight: 84, gap: 6 }}
                        onClick={() => toggleChannel(id)}
                      >
                        <span className={`smart-menu-card__icon tone-${tone}`} style={{ width: 38, height: 38 }}>
                          <Icon size={18} />
                        </span>
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Card>

            <div className="mini-grid-2">
              <Button variant="outline" onClick={() => setSubStep(1)}>Kembali</Button>
              <Button variant="primary" onClick={() => setSubStep(3)}>Lanjut sesi 3.3</Button>
            </div>
          </div>
        )}

        {!loading && !error && plan && subStep === 3 && (
          <div className="stack-4">
            <div className="row-center">
              <span className="section-step-badge">3</span>
              <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>Operasional Harian</h2>
            </div>

            <Card className="stack-3">
              <div className="row-center">
                <span className="smart-menu-card__icon tone-blue" style={{ width: 36, height: 36 }}>
                  <Clock size={18} />
                </span>
                <strong className="text-sm">Jam Buka</strong>
              </div>
              <div className="mini-grid-2">
                <Input label="Mulai" type="time" value={plan.jamBuka} onChange={(e) => update('jamBuka', e.target.value)} />
                <Input label="Tutup" type="time" value={plan.jamTutup} onChange={(e) => update('jamTutup', e.target.value)} />
              </div>
            </Card>

            <Card className="stack-3">
              <div className="row-center">
                <span className="smart-menu-card__icon tone-green" style={{ width: 36, height: 36 }}>
                  <Store size={18} />
                </span>
                <strong className="text-sm">Kapasitas per hari</strong>
              </div>
              <Input
                label={`Estimasi Output (${plan.satuanKapasitas})`}
                type="number"
                value={plan.kapasitasHarian}
                onChange={(e) => update('kapasitasHarian', Number(e.target.value) || 0)}
              />
            </Card>

            <Card className="stack-3">
              <div className="row-center">
                <span className="smart-menu-card__icon tone-ai" style={{ width: 36, height: 36 }}>
                  <Truck size={18} />
                </span>
                <strong className="text-sm">Proses Pengiriman</strong>
              </div>
              <div className="mini-grid-2">
                {[
                  { id: 'ambil_sendiri', label: 'Ambil Sendiri', icon: Store },
                  { id: 'diantar', label: 'Diantar', icon: Truck },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    className={`select-tile ${plan.pengirimanMode === id ? 'is-active' : ''}`}
                    onClick={() => update('pengirimanMode', id)}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={`select-tile w-full ${plan.pengirimanMode === 'keduanya' ? 'is-active' : ''}`}
                style={{ flexDirection: 'row', minHeight: 46 }}
                onClick={() => update('pengirimanMode', 'keduanya')}
              >
                <Building2 size={16} />
                <span>Keduanya</span>
              </button>
            </Card>

            <div className="mini-grid-2">
              <Button variant="outline" onClick={() => setSubStep(2)}>Kembali</Button>
              <Button variant="primary" loading={saving} onClick={handleSaveToSummary}>Simpan</Button>
            </div>
          </div>
        )}

        {!loading && !error && plan && subStep === 4 && (
          <div className="stack-4">
            <div className="bplan-success-banner">
              <span className="bplan-success-icon">
                <CheckCircle2 size={28} />
              </span>
              <h2 className="m-0" style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: 'var(--color-success-700)' }}>
                Mini Business Plan Terbentuk!
              </h2>
              <p className="text-muted m-0">{plan.namaUsaha} siap melangkah ke tahap selanjutnya.</p>
            </div>

            <div>
              <div className="bplan-hero-card">
                <h3 className="m-0" style={{ fontSize: 'var(--text-xl)', fontWeight: 800 }}>{plan.namaUsaha}</h3>
                <p className="m-0" style={{ fontSize: 'var(--text-xs)', fontStyle: 'italic', opacity: 0.9, marginTop: 4 }}>
                  “{plan.tagline || 'Siap melayani pelanggan'}”
                </p>
                <div className="row-center" style={{ marginTop: 10, fontSize: 'var(--text-xs)', opacity: 0.9 }}>
                  <span>Pemilik: {plan.pemilikName}</span>
                  <span>•</span>
                  <span>{plan.kategoriBisnis}</span>
                </div>
              </div>
              <div className="bplan-body-card">
                <div className="stack-2">
                  <div className="row-center" style={{ color: 'var(--color-primary-700)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    <Users size={16} /> Target Pelanggan
                  </div>
                  <div className="bplan-info-box">{plan.targetPelanggan}</div>
                </div>
                <div className="stack-2">
                  <div className="row-center" style={{ color: 'var(--color-pink-500)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    <Store size={16} /> Cara Jual
                  </div>
                  <div className="bplan-info-box stack-2">
                    <div className="nb-chip-group">
                      {(plan.saluranUtama || []).map((c) => (
                        <Badge key={c} variant="primary">{c.toUpperCase()}</Badge>
                      ))}
                    </div>
                    <span>{plan.caraJualCatatan}</span>
                  </div>
                </div>
                <div className="stack-2">
                  <div className="row-center" style={{ color: 'var(--color-success-600)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    <Settings size={16} /> Operasional
                  </div>
                  <div className="bplan-info-box">
                    <strong>{plan.jamBuka}–{plan.jamTutup}</strong>
                    <br />
                    Kapasitas {plan.kapasitasHarian} {plan.satuanKapasitas}/hari
                    <br />
                    {plan.operasionalCatatan}
                  </div>
                </div>
                <div className="stack-2">
                  <div className="row-center" style={{ color: 'var(--color-warning-600)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    <Wallet size={16} /> Modal &amp; Proyeksi
                  </div>
                  <div className="mini-grid-3">
                    <div className="bplan-metric tone-blue">
                      <span className="bplan-metric__label">Modal Awal</span>
                      <span className="bplan-metric__value">{formatRupiahShort(plan.modalAwal)}</span>
                    </div>
                    <div className="bplan-metric tone-ai">
                      <span className="bplan-metric__label">BEP Est.</span>
                      <span className="bplan-metric__value">± {plan.bepBulan} Bln</span>
                    </div>
                    <div className="bplan-metric tone-green">
                      <span className="bplan-metric__label">Untung/Bln</span>
                      <span className="bplan-metric__value">{formatRupiahShort(plan.untungPerBulan)}</span>
                    </div>
                  </div>
                  <p className="text-muted text-center m-0 row-center" style={{ justifyContent: 'center' }}>
                    <Sparkles size={13} color="var(--color-ai-500)" /> Dibuat oleh AI UMKM Pintar
                  </p>
                </div>
              </div>
            </div>

            <div className="mini-grid-2 no-print">
              <Button variant="outline" leftIcon={<Download size={16} />} onClick={() => window.print()}>
                Download PDF
              </Button>
              <Button variant="outline" leftIcon={<Share2 size={16} />} onClick={handleShare}>
                Bagikan
              </Button>
            </div>

            <Button variant="primary" size="lg" fullWidth onClick={() => setLegalWarnOpen(true)}>
              Lanjut &amp; Simpan ke Tahap 4
            </Button>
          </div>
        )}
      </main>

      <BottomNav />

      <Modal open={legalWarnOpen} onClose={() => setLegalWarnOpen(false)} title="Lanjut tanpa NIB?">
        <div className="stack-4">
          <div
            className="stack-2"
            style={{
              padding: 'var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--color-danger-50)',
              border: '1px solid var(--color-danger-100)',
            }}
          >
            <div className="row-center" style={{ color: 'var(--color-danger-700)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
              <AlertTriangle size={18} /> NIB gratis lewat OSS
            </div>
            <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
              NIB adalah identitas resmi usahamu dan sering diminta saat mengajukan pinjaman atau bantuan. Pengurusannya bisa dilakukan online di oss.go.id.
            </p>
          </div>
          <div className="mini-grid-2">
            <Button variant="ghost" onClick={() => navigate('/roadmap')}>Nanti saja</Button>
            <Button variant="primary" onClick={handleGoTahap4}>Urus NIB</Button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}