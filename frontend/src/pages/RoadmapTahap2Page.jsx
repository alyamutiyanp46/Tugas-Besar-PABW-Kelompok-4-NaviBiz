import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Pencil, Plus, Sparkles } from 'lucide-react';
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
import { formatRupiah, formatRupiahShort } from '../shared/utils/format.js';

export function RoadmapTahap2Page() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ nama: '', kategori: '', nominal: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getModalData();
      setData(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat Tahap 2.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const [newTool, setNewTool] = useState({ name: '', price: '' });

  const addTool = () => {
    if (!newTool.name.trim() || !(Number(newTool.price) > 0)) return;
    setData((prev) => ({
      ...prev,
      equipment: [
        ...prev.equipment,
        { id: `eq-${Date.now()}`, name: newTool.name.trim(), subtitle: 'Tambahanmu', price: Number(newTool.price), selected: true },
      ],
    }));
    setNewTool({ name: '', price: '' });
  };

  const toggleEquipment = (id) => {
    setData((prev) => ({
      ...prev,
      equipment: prev.equipment.map((eq) => (eq.id === id ? { ...eq, selected: !eq.selected } : eq)),
    }));
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ nama: item.nama, kategori: item.kategori || '', nominal: String(item.nominal) });
  };

  const openAdd = () => {
    setEditItem({ id: null });
    setForm({ nama: '', kategori: '', nominal: '' });
  };

  const saveOpItem = () => {
    if (!form.nama.trim() || !Number(form.nominal)) return;
    setData((prev) => {
      if (editItem?.id) {
        return {
          ...prev,
          operasionalItems: prev.operasionalItems.map((it) =>
            it.id === editItem.id
              ? { ...it, nama: form.nama.trim(), kategori: form.kategori.trim(), nominal: Number(form.nominal) }
              : it,
          ),
        };
      }
      return {
        ...prev,
        operasionalItems: [
          ...prev.operasionalItems,
          { id: `op-${Date.now()}`, nama: form.nama.trim(), kategori: form.kategori.trim(), nominal: Number(form.nominal), tipe: 'operasional' },
        ],
      };
    });
    setEditItem(null);
  };

  const totalAlat = (data?.equipment || []).filter((e) => e.selected).reduce((s, e) => s + Number(e.price || 0), 0);
  const totalOperasional = (data?.operasionalItems || []).reduce((s, i) => s + Number(i.nominal || 0), 0);
  const untung = Number(data?.untungPerBulan || 0);
  const bepBulan = untung > 0 ? Math.max(1, Math.ceil(totalAlat / untung)) : 0;

  const handleSave = async () => {
    setSaving(true);
    try {
      await calonPemilikService.saveModalData(data, true);
      setToast('Tahap 2 tersimpan!');
      setTimeout(() => navigate('/roadmap/tahap/3'), 600);
    } catch (err) {
      setToast(err?.message || 'Gagal menyimpan Tahap 2.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppContainer>
      <PageHeader title="Hitung Modal" backTo="/roadmap" />

      <main className="nb-main-content">
        <div className="stack-2">
          <div className="row-between">
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-700)' }}>
              Tahap 2 dari 5
            </span>
            <span className="text-muted" style={{ fontWeight: 700 }}>40% Selesai</span>
          </div>
          <div className="step-segments" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`step-segment ${n < 2 ? 'is-done' : n === 2 ? 'is-active' : ''}`} />
            ))}
          </div>
        </div>

        {loading && <LoadingState message="Memuat estimasi modal..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadData} />}

        {!loading && !error && data && (
          <>
            {/* SECTION 1: ALAT & INVENTARIS */}
            <section className="stack-3">
              <div className="row-center">
                <span className="section-step-badge">1</span>
                <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>
                  Kebutuhan Alat &amp; Inventaris
                </h2>
              </div>
              <Card className="stack-2">
                <p className="text-muted m-0">Ini saran alat untuk usahamu. Centang yang dibutuhkan, lalu tambahkan yang kurang di bawah.</p>
                {data.equipment.map((eq) => (
                  <button
                    key={eq.id}
                    type="button"
                    className="check-row"
                    onClick={() => toggleEquipment(eq.id)}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--radius-md)',
                      border: `1.5px solid ${eq.selected ? 'var(--color-primary-400)' : 'var(--color-border)'}`,
                      background: eq.selected ? 'var(--color-primary-50)' : 'var(--color-white)',
                      alignItems: 'center',
                    }}
                  >
                    <span className={`check-box ${eq.selected ? 'is-checked' : ''}`}>
                      {eq.selected && <Check size={14} strokeWidth={3} />}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: 'var(--text-sm)' }}>{eq.name}</strong>
                      <span className="text-muted">{eq.subtitle}</span>
                    </div>
                    <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-primary-700)', flexShrink: 0 }}>
                      {formatRupiahShort(eq.price)}
                    </strong>
                  </button>
                ))}
                <Input
                  label="Alat lain yang kamu butuhkan"
                  placeholder="Nama alat"
                  value={newTool.name}
                  onChange={(e) => setNewTool((prev) => ({ ...prev, name: e.target.value }))}
                />
                <Input
                  label="Perkiraan harga (Rp)"
                  type="number"
                  placeholder="cth: 150000"
                  value={newTool.price}
                  onChange={(e) => setNewTool((prev) => ({ ...prev, price: e.target.value }))}
                />
                <Button variant="outline" fullWidth onClick={addTool}>+ Tambah Alat</Button>
              </Card>
            </section>

            {/* SECTION 2: BIAYA OPERASIONAL */}
            <section className="stack-3">
              <div className="row-between">
                <div className="row-center">
                  <span className="section-step-badge">2</span>
                  <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>
                    Biaya Operasional (Bulanan)
                  </h2>
                </div>
                <Button variant="outline" size="sm" leftIcon={<Plus size={14} />} onClick={openAdd}>
                  Tambah
                </Button>
              </div>
              <Card compact>
                {data.operasionalItems.map((item) => (
                  <div key={item.id} className="list-row">
                    <div>
                      <strong style={{ display: 'block', fontSize: 'var(--text-sm)' }}>{item.nama}</strong>
                      <span className="text-muted">{item.kategori}</span>
                    </div>
                    <div className="row-center" style={{ gap: 6 }}>
                      <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-primary-700)' }}>
                        {formatRupiah(item.nominal)}
                      </strong>
                      <button
                        type="button"
                        className="nb-input-action"
                        onClick={() => openEdit(item)}
                        aria-label={`Edit ${item.nama}`}
                      >
                        <Pencil size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </Card>
            </section>

            {/* SECTION 3: AI ANALISIS & PROYEKSI */}
            <section className="stack-3">
              <div className="row-center">
                <span className="section-step-badge">3</span>
                <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>
                  AI Analisis &amp; Proyeksi
                </h2>
              </div>

              <Card variant="ai-solid" className="stack-3">
                <div className="mini-grid-2">
                  <div>
                    <span style={{ fontSize: 'var(--text-2xs)', opacity: 0.85 }}>Total Modal Awal</span>
                    <strong style={{ display: 'block', fontSize: 'var(--text-lg)' }}>{formatRupiah(totalAlat)}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: 'var(--text-2xs)', opacity: 0.85 }}>Operasional/Bulan</span>
                    <strong style={{ display: 'block', fontSize: 'var(--text-lg)' }}>{formatRupiah(totalOperasional)}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: 'var(--text-2xs)', opacity: 0.85 }}>Target Penjualan</span>
                    <strong style={{ display: 'block', fontSize: 'var(--text-md)' }}>{data.targetPenjualanHarian} Porsi/Hari</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: 'var(--text-2xs)', opacity: 0.85 }}>Estimasi BEP</span>
                    <strong style={{ display: 'block', fontSize: 'var(--text-md)' }}>{bepBulan} Bulan</strong>
                  </div>
                </div>
              </Card>

              <Card className="stack-2" style={{ borderLeft: '4px solid var(--color-success-500)' }}>
                <div className="row-between">
                  <strong className="text-sm">STATUS</strong>
                  <Badge variant="success">{data.aiStatusLabel}</Badge>
                </div>
                <p className="m-0 text-sm" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  {data.aiStatusDescription}
                </p>
                <div className="row-between" style={{ paddingTop: 6, borderTop: '1px solid var(--color-border-subtle)' }}>
                  <span className="text-muted">Est. Untung Bersih</span>
                  <strong style={{ color: 'var(--color-success-600)' }}>{formatRupiahShort(untung)}/bulan</strong>
                </div>
              </Card>

              <Card variant="ai" className="row-center" style={{ alignItems: 'flex-start', gap: 12 }}>
                <span className="smart-menu-card__icon tone-ai" style={{ flexShrink: 0 }}>
                  <Sparkles size={18} />
                </span>
                <div className="stack-2">
                  <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-ai-700)' }}>Insight dari AI</strong>
                  <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                    “{data.aiInsight}”
                  </p>
                </div>
              </Card>
            </section>

            <div className="stack-2">
              <Button variant="primary" size="lg" fullWidth loading={saving} onClick={handleSave}>
                Simpan &amp; Lanjut ke Tahap 3
              </Button>
              <Button variant="outline" fullWidth onClick={() => navigate('/roadmap')}>
                Kembali
              </Button>
            </div>
          </>
        )}
      </main>

      <BottomNav />

      <Modal open={Boolean(editItem)} onClose={() => setEditItem(null)} title={editItem?.id ? 'Edit Biaya' : 'Tambah Biaya'}>
        <div className="stack-3">
          <Input
            label="Nama Biaya"
            required
            value={form.nama}
            onChange={(e) => setForm((p) => ({ ...p, nama: e.target.value }))}
          />
          <Input
            label="Kategori / Catatan"
            value={form.kategori}
            onChange={(e) => setForm((p) => ({ ...p, kategori: e.target.value }))}
          />
          <Input
            label="Nominal (Rp)"
            type="number"
            required
            value={form.nominal}
            onChange={(e) => setForm((p) => ({ ...p, nominal: e.target.value }))}
          />
          <div className="mini-grid-2">
            <Button variant="secondary" onClick={() => setEditItem(null)}>Batal</Button>
            <Button variant="primary" onClick={saveOpItem} disabled={!form.nama.trim() || !Number(form.nominal)}>Simpan</Button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}