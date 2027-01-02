import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Users,
  Store,
  Settings,
  Wallet,
  Sparkles,
  Download,
  Share2,
  Pencil,
} from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Badge,
  Button,
  Input,
  LoadingState,
  ErrorState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';
import { formatRupiahShort } from '../shared/utils/format.js';

export function BPlanPage() {
  const [plan, setPlan] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadPlan = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getBusinessPlan();
      setPlan(res);
      setDraft(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat Business Plan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlan();
  }, []);

  const handleSave = async () => {
    if (!draft.namaUsaha.trim()) {
      setToast('Nama usaha wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const modal = Number(draft.modalAwal || 0);
      const untung = Number(draft.untungPerBulan || 0);
      const bepBulan = untung > 0 ? Math.max(1, Math.ceil(modal / untung)) : draft.bepBulan;
      const saved = await calonPemilikService.saveBusinessPlan({ ...draft, bepBulan }, false);
      setPlan(saved);
      setDraft(saved);
      setEditing(false);
      setToast('Business Plan berhasil diperbarui!');
    } catch (err) {
      setToast(err?.message || 'Gagal menyimpan Business Plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleShare = () => {
    const text = `${plan.namaUsaha} — "${plan.tagline}"\nTarget: ${plan.targetPelanggan}\nModal: ${formatRupiahShort(plan.modalAwal)}`;
    if (navigator.share) {
      navigator.share({ title: plan.namaUsaha, text }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text);
      setToast('Ringkasan Business Plan disalin!');
    }
  };

  return (
    <AppContainer>
      <PageHeader title="B-Plan" backTo="/dashboard" />

      <main className="nb-main-content">
        {loading && <LoadingState message="Memuat Business Plan..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadPlan} />}

        {!loading && !error && plan && !editing && (
          <>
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
                <h2 className="m-0" style={{ fontSize: 'var(--text-xl)', fontWeight: 800 }}>{plan.namaUsaha}</h2>
                <p className="m-0" style={{ fontSize: 'var(--text-xs)', fontStyle: 'italic', opacity: 0.92, marginTop: 4 }}>
                  “{plan.tagline || 'Tagline usaha belum diatur'}”
                </p>
                <div className="row-center" style={{ marginTop: 10, fontSize: 'var(--text-xs)', opacity: 0.92 }}>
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

            <Button
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<Pencil size={16} />}
              className="no-print"
              onClick={() => {
                setDraft(plan);
                setEditing(true);
              }}
            >
              Edit Business Plan
            </Button>
          </>
        )}

        {!loading && !error && draft && editing && (
          <Card className="stack-4">
            <h2 className="section-title">Edit Business Plan</h2>
            <Input
              label="Nama Usaha"
              required
              value={draft.namaUsaha}
              onChange={(e) => setDraft((p) => ({ ...p, namaUsaha: e.target.value }))}
            />
            <Input
              label="Tagline Usaha"
              value={draft.tagline}
              onChange={(e) => setDraft((p) => ({ ...p, tagline: e.target.value }))}
            />
            <Input
              label="Target Pelanggan"
              multiline
              rows={3}
              value={draft.targetPelanggan}
              onChange={(e) => setDraft((p) => ({ ...p, targetPelanggan: e.target.value }))}
            />
            <Input
              label="Catatan Cara Jual"
              multiline
              rows={2}
              value={draft.caraJualCatatan}
              onChange={(e) => setDraft((p) => ({ ...p, caraJualCatatan: e.target.value }))}
            />
            <Input
              label="Catatan Operasional"
              multiline
              rows={2}
              value={draft.operasionalCatatan}
              onChange={(e) => setDraft((p) => ({ ...p, operasionalCatatan: e.target.value }))}
            />
            <div className="mini-grid-2">
              <Input
                label="Modal Awal (Rp)"
                type="number"
                value={draft.modalAwal}
                onChange={(e) => setDraft((p) => ({ ...p, modalAwal: Number(e.target.value) || 0 }))}
              />
              <Input
                label="Untung/Bulan (Rp)"
                type="number"
                value={draft.untungPerBulan}
                onChange={(e) => setDraft((p) => ({ ...p, untungPerBulan: Number(e.target.value) || 0 }))}
              />
            </div>
            <div className="mini-grid-2">
              <Button variant="secondary" onClick={() => setEditing(false)}>Batal</Button>
              <Button variant="primary" loading={saving} onClick={handleSave}>Simpan</Button>
            </div>
          </Card>
        )}
      </main>

      <BottomNav />
      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
