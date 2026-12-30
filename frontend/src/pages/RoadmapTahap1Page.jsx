import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Button,
  Input,
  ResetQuizModal,
  LoadingState,
  ErrorState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

const TARGET_OPTIONS = ['Karyawan Kantor', 'Anak Sekolah', 'Mahasiswa', 'Ibu Rumah Tangga'];
const DAYA_BELI = [
  { id: 'ekonomis', label: 'Ekonomis', sub: 'Rp 10k–20k' },
  { id: 'menengah', label: 'Menengah', sub: 'Rp 25k–45k' },
  { id: 'premium', label: 'Premium', sub: 'Rp 50k+' },
];
const JANGKAUAN = [
  { id: '2km', label: 'Dalam 2km' },
  { id: 'kecamatan', label: 'Satu Kecamatan' },
  { id: 'kota', label: 'Satu Kota' },
];

export function RoadmapTahap1Page() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [customTarget, setCustomTarget] = useState('');
  const [showCustomTarget, setShowCustomTarget] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getIdeValidasi();
      setData(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat Tahap 1.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleChecklist = (key) => {
    setData((prev) => ({
      ...prev,
      checklist: prev.checklist.map((c) => (c.key === key ? { ...c, checked: !c.checked } : c)),
    }));
  };

  const updateNote = (key, note) => {
    setData((prev) => ({
      ...prev,
      checklist: prev.checklist.map((c) => (c.key === key ? { ...c, note } : c)),
    }));
  };

  const toggleTarget = (label) => {
    setData((prev) => {
      const exists = prev.targetPembeli.includes(label);
      return {
        ...prev,
        targetPembeli: exists
          ? prev.targetPembeli.filter((x) => x !== label)
          : [...prev.targetPembeli, label],
      };
    });
  };

  const addCustomTarget = () => {
    const val = customTarget.trim();
    if (!val) return;
    if (!data.targetPembeli.includes(val)) {
      setData((prev) => ({ ...prev, targetPembeli: [...prev.targetPembeli, val] }));
    }
    setCustomTarget('');
    setShowCustomTarget(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await calonPemilikService.saveIdeValidasi(data, true);
      setToast('Tahap 1 tersimpan!');
      setTimeout(() => navigate('/roadmap/tahap/2'), 600);
    } catch (err) {
      setToast(err?.message || 'Gagal menyimpan Tahap 1.');
    } finally {
      setSaving(false);
    }
  };

  const allTargets = Array.from(new Set([...TARGET_OPTIONS, ...(data?.targetPembeli || [])]));

  return (
    <AppContainer>
      <PageHeader title="Ide & Validasi" backTo="/roadmap" />

      <main className="nb-main-content">
        <div className="stack-2">
          <div className="row-between">
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-700)' }}>
              Tahap 1 dari 5
            </span>
            <span className="text-muted" style={{ fontWeight: 700 }}>20% Selesai</span>
          </div>
          <div className="step-segments" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`step-segment ${n === 1 ? 'is-active' : ''}`} />
            ))}
          </div>
        </div>

        {loading && <LoadingState message="Memuat data ide & validasi..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadData} />}

        {!loading && !error && data && (
          <>
            {/* RINGKASAN HASIL QUIZ */}
            <Card className="stack-3">
              <div className="row-between">
                <strong className="text-sm">Ringkasan Hasil Quiz</strong>
                <button type="button" className="auth-link" style={{ fontSize: 'var(--text-xs)' }} onClick={() => setResetOpen(true)}>
                  Ulang Quiz
                </button>
              </div>
              <div className="mini-grid-2">
                <div className="bplan-info-box">
                  <span className="bplan-metric__label">USAHA</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{data.quizSummary?.bidangUsaha || '-'}</strong>
                </div>
                <div className="bplan-info-box">
                  <span className="bplan-metric__label">MODAL</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{data.quizSummary?.modalAwal || '-'}</strong>
                </div>
                <div className="bplan-info-box">
                  <span className="bplan-metric__label">LOKASI</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{data.quizSummary?.lokasiUsaha || '-'}</strong>
                </div>
                <div className="bplan-info-box">
                  <span className="bplan-metric__label">WAKTU</span>
                  <strong style={{ color: 'var(--color-text-primary)' }}>{data.quizSummary?.waktuLuang || '-'}</strong>
                </div>
              </div>
            </Card>

            {/* CHECKLIST VALIDASI IDE */}
            <section className="stack-3">
              <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>Checklist Validasi Ide</h2>
              {data.checklist.map((item) => (
                <Card key={item.key} compact className="stack-2">
                  <button type="button" className="check-row" onClick={() => toggleChecklist(item.key)}>
                    <span className={`check-box ${item.checked ? 'is-checked' : ''}`}>
                      {item.checked && <Check size={14} strokeWidth={3} />}
                    </span>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {item.label}
                    </span>
                  </button>
                  {item.placeholder && (
                    <Input
                      placeholder={item.placeholder}
                      value={item.note || ''}
                      onChange={(e) => updateNote(item.key, e.target.value)}
                      style={{ fontSize: 'var(--text-xs)' }}
                    />
                  )}
                </Card>
              ))}
            </section>

            {/* TARGET PASAR */}
            <section className="stack-3">
              <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>Target Pasar</h2>

              <Card className="stack-4">
                <div className="stack-2">
                  <span className="text-sm" style={{ fontWeight: 700 }}>Siapa target pembelimu?</span>
                  <div className="nb-chip-group">
                    {allTargets.map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`nb-chip nb-chip--soft ${data.targetPembeli.includes(t) ? 'is-active' : ''}`}
                        onClick={() => toggleTarget(t)}
                      >
                        {t}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="nb-chip"
                      onClick={() => setShowCustomTarget((v) => !v)}
                    >
                      Lainnya +
                    </button>
                  </div>
                  {showCustomTarget && (
                    <div className="row-center">
                      <div style={{ flex: 1 }}>
                        <Input
                          placeholder="Tambahkan segmen lain..."
                          value={customTarget}
                          onChange={(e) => setCustomTarget(e.target.value)}
                        />
                      </div>
                      <Button size="sm" variant="primary" onClick={addCustomTarget}>Tambah</Button>
                    </div>
                  )}
                </div>

                <div className="stack-2">
                  <div className="row-between">
                    <span className="text-sm" style={{ fontWeight: 700 }}>Rentang Usia</span>
                    <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--color-primary-600)' }}>
                      {data.ageMin}–{data.ageMax} Tahun
                    </strong>
                  </div>
                  <div className="mini-grid-2">
                    <Input
                      label="Usia Min"
                      type="number"
                      min={10}
                      max={data.ageMax}
                      value={data.ageMin}
                      onChange={(e) => setData((prev) => ({ ...prev, ageMin: Number(e.target.value) || 10 }))}
                    />
                    <Input
                      label="Usia Maks"
                      type="number"
                      min={data.ageMin}
                      max={80}
                      value={data.ageMax}
                      onChange={(e) => setData((prev) => ({ ...prev, ageMax: Number(e.target.value) || 60 }))}
                    />
                  </div>
                </div>

                <div className="stack-2">
                  <span className="text-sm" style={{ fontWeight: 700 }}>Daya Beli</span>
                  <div className="mini-grid-3">
                    {DAYA_BELI.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className={`select-tile ${data.dayaBeli === d.id ? 'is-active' : ''}`}
                        onClick={() => setData((prev) => ({ ...prev, dayaBeli: d.id }))}
                      >
                        <strong>{d.label}</strong>
                        <span className="text-muted" style={{ fontSize: '10px' }}>{d.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="stack-2">
                  <span className="text-sm" style={{ fontWeight: 700 }}>Jangkauan Area</span>
                  <div className="mini-grid-3">
                    {JANGKAUAN.map((j) => (
                      <button
                        key={j.id}
                        type="button"
                        className={`select-tile ${data.jangkauanArea === j.id ? 'is-active' : ''}`}
                        onClick={() => setData((prev) => ({ ...prev, jangkauanArea: j.id }))}
                      >
                        <strong>{j.label}</strong>
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            </section>

            {/* VALUE PROPOSITION */}
            <section className="stack-3">
              <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>Value Proposition</h2>
              <Card variant="tinted">
                <p className="m-0 text-sm" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                  {data.valuePropositionMode === 'ai' ? data.valuePropositionAi : data.valuePropositionManual}
                </p>
              </Card>

              <Card variant="ai" className="stack-2">
                <div className="row-center" style={{ color: 'var(--color-ai-700)', fontSize: 'var(--text-xs)', fontWeight: 800 }}>
                  <Sparkles size={15} /> REKOMENDASI OTOMATIS
                </div>
                <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                  “{data.valuePropositionAi}”
                </p>
              </Card>

              <div className="mini-grid-2">
                <Button
                  variant={data.valuePropositionMode === 'ai' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setData((prev) => ({ ...prev, valuePropositionMode: 'ai' }))}
                >
                  Versi AI
                </Button>
                <Button
                  variant={data.valuePropositionMode === 'manual' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setData((prev) => ({ ...prev, valuePropositionMode: 'manual' }))}
                >
                  Manual
                </Button>
              </div>

              {data.valuePropositionMode === 'manual' && (
                <Input
                  label="Value Proposition Manual"
                  multiline
                  rows={3}
                  value={data.valuePropositionManual}
                  onChange={(e) => setData((prev) => ({ ...prev, valuePropositionManual: e.target.value }))}
                />
              )}
            </section>

            <div className="stack-2">
              <Button variant="primary" size="lg" fullWidth loading={saving} onClick={handleSave}>
                Simpan &amp; Lanjut ke Tahap 2
              </Button>
              <Button variant="outline" fullWidth onClick={() => navigate('/roadmap')}>
                Kembali
              </Button>
            </div>
          </>
        )}
      </main>

      <BottomNav />
      <ResetQuizModal open={resetOpen} onClose={() => setResetOpen(false)} />
      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}