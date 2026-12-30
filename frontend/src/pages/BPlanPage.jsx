import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  ShieldCheck,
  Rocket,
  MapPin,
  Bot,
  ChevronRight,
  Target,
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
import { formatRupiah, formatRupiahShort } from '../shared/utils/format.js';

const CHANNEL_OPTIONS = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'instagram', label: 'Instagram/TikTok' },
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'word_of_mouth', label: 'Mulut ke Mulut' },
];

export function BPlanPage() {
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [draft, setDraft] = useState(null);
  const [details, setDetails] = useState({
    ide: null,
    modal: null,
    legal: [],
    persiapan: null,
    roadmap: null,
    selectedLocation: null,
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadPlan = async () => {
    setLoading(true);
    setError('');
    try {
      const [bp, ide, modal, legal, persiapan, roadmap] = await Promise.all([
        calonPemilikService.getBusinessPlan(),
        calonPemilikService.getIdeValidasi().catch(() => null),
        calonPemilikService.getModalData().catch(() => null),
        calonPemilikService.getLegalDocs().catch(() => []),
        calonPemilikService.getPersiapanBuka().catch(() => null),
        calonPemilikService.getRoadmapState().catch(() => null),
      ]);
      const selectedLocation = calonPemilikService.getSelectedLocation();
      setPlan(bp);
      setDraft(bp);
      setDetails({
        ide,
        modal,
        legal: legal || [],
        persiapan,
        roadmap,
        selectedLocation,
      });
    } catch (err) {
      setError(err?.message || 'Gagal memuat Business Plan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlan();
  }, []);

  const toggleDraftChannel = (id) => {
    setDraft((prev) => {
      const list = prev.saluranUtama || [];
      return {
        ...prev,
        saluranUtama: list.includes(id) ? list.filter((c) => c !== id) : [...list, id],
      };
    });
  };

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

  const buildAiReviewPrompt = (focus = 'full') => {
    const opsTotal = (details.modal?.operasionalItems || []).reduce(
      (s, i) => s + Number(i.nominal || 0),
      0,
    );
    const legalSummary = (details.legal || [])
      .map((d) => `${d.title}: ${d.status}`)
      .join(', ');
    const loc = details.selectedLocation
      ? `${details.selectedLocation.name} (${details.selectedLocation.region})`
      : details.ide?.quizSummary?.lokasiUsaha || 'Belum ditentukan';
    const summaryBlock = [
      `Nama Usaha: ${plan.namaUsaha} (${plan.kategoriBisnis})`,
      `Tagline: ${plan.tagline || '-'}`,
      `Target Pelanggan: ${plan.targetPelanggan || '-'}`,
      `Lokasi: ${loc}`,
      `Saluran Jual: ${(plan.saluranUtama || []).join(', ') || '-'}`,
      `Jam Operasional: ${plan.jamBuka}–${plan.jamTutup}, Kapasitas ${plan.kapasitasHarian} ${plan.satuanKapasitas}/hari`,
      `Modal Awal: ${formatRupiah(plan.modalAwal)}, Operasional/Bulan: ${formatRupiah(opsTotal)}, Untung/Bulan: ${formatRupiah(plan.untungPerBulan)}, BEP: ±${plan.bepBulan} bulan`,
      `Legalitas: ${legalSummary || '-'}`,
    ].join('\n');

    if (focus === 'modal') {
      return `Tolong cek kelayakan modal, biaya operasional, dan estimasi BEP pada Business Plan saya berikut ini:\n\n${summaryBlock}`;
    }
    return `Tolong review Business Plan saya secara lengkap. Apakah sudah benar, apa kekurangannya, dan saran perbaikannya?\n\n${summaryBlock}`;
  };

  const handleAskAi = (focus = 'full') => {
    navigate('/chat', {
      state: { initialPrompt: buildAiReviewPrompt(focus) },
    });
  };

  const handleShare = () => {
    const text = [
      `Business Plan — ${plan.namaUsaha} (${plan.kategoriBisnis})`,
      `"${plan.tagline}"`,
      `Target: ${plan.targetPelanggan}`,
      `Modal: ${formatRupiahShort(plan.modalAwal)} | BEP: ±${plan.bepBulan} Bln | Untung/Bln: ${formatRupiahShort(plan.untungPerBulan)}`,
    ].join('\n');
    if (navigator.share) {
      navigator.share({ title: plan.namaUsaha, text }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text);
      setToast('Ringkasan Business Plan disalin!');
    }
  };

  const checklistDone = (details.ide?.checklist || []).filter((c) => c.checked).length;
  const checklistTotal = (details.ide?.checklist || []).length;
  const selectedEquipment = (details.modal?.equipment || []).filter((e) => e.selected);
  const opsItems = details.modal?.operasionalItems || [];
  const totalOps = opsItems.reduce((s, i) => s + Number(i.nominal || 0), 0);
  const activePromos = (details.persiapan?.promos || []).filter((p) => p.active);
  const doneStages = Math.min(5, Math.max(0, (details.roadmap?.currentStage || 1) - 1));
  const valueProp =
    details.ide?.valuePropositionMode === 'manual' && details.ide?.valuePropositionManual
      ? details.ide.valuePropositionManual
      : details.ide?.valuePropositionAi;

  return (
    <AppContainer>
      <PageHeader title="Business Plan" subtitle="Rangkuman lengkap & terhubung AI" backTo="/dashboard" />

      <main className="nb-main-content">
        {loading && <LoadingState message="Menyusun ringkasan Business Plan..." rows={4} />}
        {!loading && error && <ErrorState description={error} onRetry={loadPlan} />}

        {!loading && !error && plan && !editing && (
          <>
            {/* BANNER STATUS */}
            <div className="bplan-success-banner">
              <span className="bplan-success-icon">
                <CheckCircle2 size={28} />
              </span>
              <h2 className="m-0" style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: 'var(--color-success-700)' }}>
                {doneStages >= 5 ? 'Business Plan Lengkap & Siap Jalan!' : 'Ringkasan Business Plan Aktif'}
              </h2>
              <p className="text-muted m-0">
                {doneStages}/5 tahap roadmap tersinkron otomatis ke dokumen ini.
              </p>
            </div>

            {/* KARTU INTEGRASI NAVIBOT AI */}
            <Card variant="ai" className="stack-3 no-print">
              <div className="row-between">
                <div className="row-center" style={{ color: 'var(--color-ai-700)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                  <Bot size={18} /> Evaluasi dengan NaviBot AI
                </div>
                <Badge variant="ai">Terhubung</Badge>
              </div>
              <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                Tanyakan langsung ke AI apakah rencana bisnismu sudah matang, cek kelayakan modal &amp; BEP, atau minta saran strategi.
              </p>
              <div className="mini-grid-2">
                <Button
                  variant="ai"
                  size="sm"
                  leftIcon={<Sparkles size={14} />}
                  onClick={() => handleAskAi('full')}
                >
                  Review B-Plan
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAskAi('modal')}
                >
                  Cek Modal &amp; BEP
                </Button>
              </div>
            </Card>

            {/* DOKUMEN BUSINESS PLAN LENGKAP */}
            <div>
              <div className="bplan-hero-card">
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <h2 className="m-0" style={{ fontSize: 'var(--text-xl)', fontWeight: 800 }}>
                      {plan.namaUsaha}
                    </h2>
                    <p className="m-0" style={{ fontSize: 'var(--text-xs)', fontStyle: 'italic', opacity: 0.92, marginTop: 4 }}>
                      “{plan.tagline || 'Tagline usaha belum diatur'}”
                    </p>
                  </div>
                  <Badge variant="gold">{plan.kategoriBisnis}</Badge>
                </div>
                <div className="row-center" style={{ marginTop: 12, fontSize: 'var(--text-xs)', opacity: 0.9 }}>
                  <span>Pemilik: <strong>{plan.pemilikName || 'Pengguna'}</strong></span>
                  <span>•</span>
                  <span>Progres: <strong>{doneStages}/5 Tahap</strong></span>
                </div>
              </div>

              <div className="bplan-body-card">
                {/* 1. PROFIL & VALIDASI IDE (QUIZ + TAHAP 1) */}
                <div className="stack-2">
                  <div className="row-between">
                    <div className="row-center" style={{ color: 'var(--color-primary-700)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                      <Target size={16} /> 1. Ide &amp; Profil Usaha
                    </div>
                    <button type="button" className="auth-link no-print" style={{ fontSize: '11px' }} onClick={() => navigate('/roadmap/tahap/1')}>
                      Tahap 1 <ChevronRight size={12} style={{ verticalAlign: 'middle' }} />
                    </button>
                  </div>
                  <div className="bplan-info-box stack-2">
                    <div className="mini-grid-2">
                      <div>
                        <span className="bplan-metric__label">MODAL QUIZ</span>
                        <strong style={{ color: 'var(--color-text-primary)' }}>{details.ide?.quizSummary?.modalAwal || '-'}</strong>
                      </div>
                      <div>
                        <span className="bplan-metric__label">WAKTU</span>
                        <strong style={{ color: 'var(--color-text-primary)' }}>{details.ide?.quizSummary?.waktuLuang || '-'}</strong>
                      </div>
                      <div>
                        <span className="bplan-metric__label">PENGALAMAN</span>
                        <strong style={{ color: 'var(--color-text-primary)' }}>{details.ide?.quizSummary?.pengalaman || '-'}</strong>
                      </div>
                      <div>
                        <span className="bplan-metric__label">VALIDASI</span>
                        <strong style={{ color: 'var(--color-text-primary)' }}>{checklistDone}/{checklistTotal} ceklis</strong>
                      </div>
                    </div>
                    {valueProp && (
                      <div style={{ paddingTop: 6, borderTop: '1px solid var(--color-border-subtle)' }}>
                        <span className="bplan-metric__label">VALUE PROPOSITION</span>
                        <p className="m-0" style={{ color: 'var(--color-text-primary)', marginTop: 2 }}>{valueProp}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. TARGET PELANGGAN & PASAR */}
                <div className="stack-2">
                  <div className="row-center" style={{ color: 'var(--color-primary-700)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    <Users size={16} /> 2. Target Pelanggan
                  </div>
                  <div className="bplan-info-box stack-2">
                    <p className="m-0" style={{ color: 'var(--color-text-primary)' }}>
                      {plan.targetPelanggan || 'Belum diisi.'}
                    </p>
                    {details.ide && (
                      <div className="nb-chip-group">
                        {(details.ide.targetPembeli || []).map((t) => (
                          <Badge key={t} variant="neutral">{t}</Badge>
                        ))}
                        <Badge variant="primary">Usia {details.ide.ageMin}–{details.ide.ageMax}</Badge>
                        <Badge variant="primary">Daya beli: {details.ide.dayaBeli}</Badge>
                        <Badge variant="primary">Area: {details.ide.jangkauanArea}</Badge>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. STRATEGI PENJUALAN (TAHAP 3) */}
                <div className="stack-2">
                  <div className="row-between">
                    <div className="row-center" style={{ color: 'var(--color-pink-500)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                      <Store size={16} /> 3. Cara Jual &amp; Pemasaran
                    </div>
                    <button type="button" className="auth-link no-print" style={{ fontSize: '11px' }} onClick={() => navigate('/roadmap/tahap/3')}>
                      Tahap 3 <ChevronRight size={12} style={{ verticalAlign: 'middle' }} />
                    </button>
                  </div>
                  <div className="bplan-info-box stack-2">
                    <div className="nb-chip-group">
                      <Badge variant="neutral">Model: {(plan.targetModel || 'b2c').toUpperCase()}</Badge>
                      <Badge variant="neutral">Jual: {plan.caraJualMode || 'keduanya'}</Badge>
                      <Badge variant="neutral">Distribusi: {plan.distribusiMode || 'sendiri'}</Badge>
                    </div>
                    <div className="nb-chip-group">
                      {(plan.saluranUtama || []).map((c) => (
                        <Badge key={c} variant="primary">{c.toUpperCase()}</Badge>
                      ))}
                    </div>
                    {plan.caraJualCatatan && <span>{plan.caraJualCatatan}</span>}
                  </div>
                </div>

                {/* 4. OPERASIONAL & LOKASI (TAHAP 3 & PETA) */}
                <div className="stack-2">
                  <div className="row-between">
                    <div className="row-center" style={{ color: 'var(--color-success-600)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                      <Settings size={16} /> 4. Operasional &amp; Lokasi
                    </div>
                    <button type="button" className="auth-link no-print" style={{ fontSize: '11px' }} onClick={() => navigate('/peta')}>
                      Ubah Lokasi <ChevronRight size={12} style={{ verticalAlign: 'middle' }} />
                    </button>
                  </div>
                  <div className="bplan-info-box stack-2">
                    <div className="row-between">
                      <span><strong>{plan.jamBuka}–{plan.jamTutup}</strong></span>
                      <Badge variant="success">
                        {plan.kapasitasHarian} {plan.satuanKapasitas}/hari
                      </Badge>
                    </div>
                    <span>Pengiriman: <strong>{plan.pengirimanMode || 'keduanya'}</strong></span>
                    {details.selectedLocation ? (
                      <div className="row-center" style={{ color: 'var(--color-primary-700)', fontWeight: 600 }}>
                        <MapPin size={14} />
                        <span>
                          {details.selectedLocation.name} ({details.selectedLocation.region}) · Potensi {details.selectedLocation.potensi}
                        </span>
                      </div>
                    ) : (
                      <span className="text-muted">
                        Rencana lokasi awal: <strong>{details.ide?.quizSummary?.lokasiUsaha || 'Belum dipilih di Peta'}</strong>
                      </span>
                    )}
                    {plan.operasionalCatatan && (
                      <span style={{ whiteSpace: 'pre-line' }}>{plan.operasionalCatatan}</span>
                    )}
                  </div>
                </div>

                {/* 5. MODAL & PROYEKSI KEUANGAN (TAHAP 2) */}
                <div className="stack-2">
                  <div className="row-between">
                    <div className="row-center" style={{ color: 'var(--color-warning-600)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                      <Wallet size={16} /> 5. Modal &amp; Proyeksi
                    </div>
                    <button type="button" className="auth-link no-print" style={{ fontSize: '11px' }} onClick={() => navigate('/roadmap/tahap/2')}>
                      Tahap 2 <ChevronRight size={12} style={{ verticalAlign: 'middle' }} />
                    </button>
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
                  <div className="bplan-info-box stack-2">
                    <div className="row-between">
                      <span className="bplan-metric__label">OPERASIONAL / BULAN</span>
                      <strong style={{ color: 'var(--color-text-primary)' }}>{formatRupiah(totalOps)}</strong>
                    </div>
                    {selectedEquipment.length > 0 && (
                      <div>
                        <span className="bplan-metric__label">PERALATAN TERPILIH ({selectedEquipment.length})</span>
                        <p className="m-0" style={{ marginTop: 2 }}>
                          {selectedEquipment.map((e) => `${e.name} (${formatRupiahShort(e.price)})`).join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 6. LEGALITAS (TAHAP 4) */}
                <div className="stack-2">
                  <div className="row-between">
                    <div className="row-center" style={{ color: 'var(--color-primary-700)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                      <ShieldCheck size={16} /> 6. Legalitas &amp; Perizinan
                    </div>
                    <button type="button" className="auth-link no-print" style={{ fontSize: '11px' }} onClick={() => navigate('/roadmap/tahap/4')}>
                      Tahap 4 <ChevronRight size={12} style={{ verticalAlign: 'middle' }} />
                    </button>
                  </div>
                  <div className="bplan-info-box">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Dokumen</th>
                          <th>Prioritas</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {details.legal.map((doc) => (
                          <tr key={doc.key}>
                            <td><strong>{doc.title.split('(')[0].trim()}</strong></td>
                            <td>{doc.prioritas}</td>
                            <td>
                              <Badge
                                variant={
                                  doc.status === 'Selesai'
                                    ? 'success'
                                    : doc.status === 'On Progres'
                                      ? 'warning'
                                      : 'neutral'
                                }
                              >
                                {doc.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 7. KESIAPAN PELUNCURAN (TAHAP 5) */}
                <div className="stack-2">
                  <div className="row-between">
                    <div className="row-center" style={{ color: 'var(--color-ai-600)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                      <Rocket size={16} /> 7. Kesiapan Peluncuran
                    </div>
                    <button type="button" className="auth-link no-print" style={{ fontSize: '11px' }} onClick={() => navigate('/roadmap/tahap/5')}>
                      Tahap 5 <ChevronRight size={12} style={{ verticalAlign: 'middle' }} />
                    </button>
                  </div>
                  <div className="bplan-info-box stack-2">
                    <div className="row-between">
                      <span>Promo aktif: <strong>{activePromos.length}</strong></span>
                      <span>Pembayaran: <strong>{(details.persiapan?.paymentMethods || []).map((p) => p.toUpperCase()).join(', ') || '-'}</strong></span>
                    </div>
                    {activePromos.length > 0 && (
                      <div className="nb-chip-group">
                        {activePromos.map((p) => (
                          <Badge key={p.key} variant="ai">{p.title}</Badge>
                        ))}
                      </div>
                    )}
                    {(details.persiapan?.launchSchedule || []).length > 0 && (
                      <div style={{ paddingTop: 6, borderTop: '1px solid var(--color-border-subtle)' }}>
                        <span className="bplan-metric__label">TARGET 7 HARI PERTAMA</span>
                        <p className="m-0" style={{ marginTop: 2 }}>
                          {details.persiapan.launchSchedule.map((r) => `Hari ${r.hari}: ${r.target}`).join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>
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
              Edit Business Plan Secara Manual
            </Button>
          </>
        )}

        {/* MODE EDIT MANUAL LENGKAP */}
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
            <div className="stack-2">
              <span className="nb-label">Saluran Penjualan Utama</span>
              <div className="nb-chip-group">
                {CHANNEL_OPTIONS.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    className={`nb-chip nb-chip--soft ${(draft.saluranUtama || []).includes(ch.id) ? 'is-active' : ''}`}
                    onClick={() => toggleDraftChannel(ch.id)}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mini-grid-2">
              <Input
                label="Jam Buka"
                type="time"
                value={draft.jamBuka}
                onChange={(e) => setDraft((p) => ({ ...p, jamBuka: e.target.value }))}
              />
              <Input
                label="Jam Tutup"
                type="time"
                value={draft.jamTutup}
                onChange={(e) => setDraft((p) => ({ ...p, jamTutup: e.target.value }))}
              />
            </div>
            <div className="mini-grid-2">
              <Input
                label="Kapasitas Harian"
                type="number"
                value={draft.kapasitasHarian}
                onChange={(e) => setDraft((p) => ({ ...p, kapasitasHarian: Number(e.target.value) || 0 }))}
              />
              <Input
                label="Satuan"
                value={draft.satuanKapasitas}
                onChange={(e) => setDraft((p) => ({ ...p, satuanKapasitas: e.target.value }))}
              />
            </div>
            <Input
              label="Catatan Cara Jual & Pemasaran"
              multiline
              rows={2}
              value={draft.caraJualCatatan}
              onChange={(e) => setDraft((p) => ({ ...p, caraJualCatatan: e.target.value }))}
            />
            <Input
              label="Catatan Operasional & Lokasi"
              multiline
              rows={3}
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
              <Button variant="primary" loading={saving} onClick={handleSave}>Simpan Perubahan</Button>
            </div>
          </Card>
        )}
      </main>

      <BottomNav />
      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
