import { useEffect, useState } from 'react';
import { Sparkles, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Button,
  Input,
  Modal,
  LoadingState,
  ErrorState,
  EmptyState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';
import { formatRupiah, formatRupiahShort } from '../shared/utils/format.js';

export function ModalPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ nama: '', kategori: '', nominal: '' });
  const [toast, setToast] = useState('');

  const loadModal = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getModalData();
      setData(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat kalkulator modal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModal();
  }, []);

  const totalAlat = (data?.equipment || []).filter((e) => e.selected).reduce((s, e) => s + Number(e.price || 0), 0);
  const totalOperasional = (data?.operasionalItems || []).reduce((s, i) => s + Number(i.nominal || 0), 0);
  const untung = Number(data?.untungPerBulan || 0);
  const bepBulan = untung > 0 ? Math.max(1, Math.ceil(totalAlat / untung)) : 0;

  const openAdd = () => {
    setEditItem({ id: null });
    setForm({ nama: '', kategori: '', nominal: '' });
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ nama: item.nama, kategori: item.kategori || '', nominal: String(item.nominal) });
  };

  const saveBiayaItem = () => {
    if (!form.nama.trim() || !Number(form.nominal)) return;
    setData((prev) => {
      const list = prev.operasionalItems || [];
      if (editItem?.id) {
        return {
          ...prev,
          operasionalItems: list.map((it) =>
            it.id === editItem.id
              ? { ...it, nama: form.nama.trim(), kategori: form.kategori.trim(), nominal: Number(form.nominal) }
              : it,
          ),
        };
      }
      return {
        ...prev,
        operasionalItems: [
          ...list,
          { id: `op-${Date.now()}`, nama: form.nama.trim(), kategori: form.kategori.trim(), nominal: Number(form.nominal), tipe: 'operasional' },
        ],
      };
    });
    setEditItem(null);
  };

  const deleteBiayaItem = (id) => {
    setData((prev) => ({
      ...prev,
      operasionalItems: prev.operasionalItems.filter((it) => it.id !== id),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await calonPemilikService.saveModalData(data, false);
      setToast('Rincian modal berhasil disimpan!');
    } catch (err) {
      setToast(err?.message || 'Gagal menyimpan modal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppContainer>
      <PageHeader title="Modal" backTo="/dashboard" />

      <main className="nb-main-content">
        {loading && <LoadingState message="Menghitung estimasi modal..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadModal} />}

        {!loading && !error && data && (
          <>
            <Card variant="ai-solid" className="stack-3">
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <span style={{ fontSize: 'var(--text-xs)', opacity: 0.85 }}>Total Modal Awal</span>
                  <h2 className="m-0" style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: 2 }}>
                    {formatRupiah(totalAlat)}
                  </h2>
                </div>
                <Sparkles size={26} style={{ opacity: 0.85 }} />
              </div>

              <div className="mini-grid-3" style={{ paddingTop: 6 }}>
                <div>
                  <span style={{ display: 'block', fontSize: 'var(--text-2xs)', opacity: 0.8 }}>BEP Est.</span>
                  <strong style={{ fontSize: 'var(--text-sm)' }}>{formatRupiahShort(totalOperasional)}</strong>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: 'var(--text-2xs)', opacity: 0.8 }}>Untung/Bulan</span>
                  <strong style={{ fontSize: 'var(--text-sm)' }}>{formatRupiahShort(untung)}</strong>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: 'var(--text-2xs)', opacity: 0.8 }}>Estimasi BEP</span>
                  <strong style={{ fontSize: 'var(--text-sm)' }}>{bepBulan} Bulan</strong>
                </div>
              </div>
            </Card>

            <Card variant="ai" className="row-center" style={{ alignItems: 'flex-start', gap: 12 }}>
              <span className="smart-menu-card__icon tone-ai" style={{ flexShrink: 0 }}>
                <Sparkles size={20} />
              </span>
              <div className="stack-2">
                <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-ai-700)' }}>
                  Insight dari AI
                </strong>
                <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
                  “{data.aiInsight}”
                </p>
              </div>
            </Card>

            <div className="row-between">
              <h2 className="section-title">Rincian Biaya</h2>
              <Button variant="outline" size="sm" leftIcon={<Plus size={14} />} onClick={openAdd}>
                Tambah
              </Button>
            </div>

            {data.operasionalItems.length === 0 ? (
              <EmptyState title="Belum ada rincian biaya" description="Tambahkan komponen biaya operasional bulanan." />
            ) : (
              <Card compact>
                {data.operasionalItems.map((item) => (
                  <div key={item.id} className="list-row">
                    <div style={{ minWidth: 0 }}>
                      <p className="m-0" style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>{item.nama}</p>
                      <p className="text-muted m-0">{item.kategori || 'Operasional'}</p>
                    </div>
                    <div className="row-center" style={{ gap: 6, flexShrink: 0 }}>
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
                      <button
                        type="button"
                        className="nb-input-action"
                        onClick={() => deleteBiayaItem(item.id)}
                        aria-label={`Hapus ${item.nama}`}
                        style={{ color: 'var(--color-danger-500)' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </Card>
            )}

            <Button variant="primary" size="lg" fullWidth loading={saving} onClick={handleSave}>
              Simpan
            </Button>
          </>
        )}
      </main>

      <BottomNav />

      <Modal open={Boolean(editItem)} onClose={() => setEditItem(null)} title={editItem?.id ? 'Edit Biaya' : 'Tambah Biaya'}>
        <div className="stack-3">
          <Input
            label="Nama Biaya"
            required
            placeholder="cth: Bahan Baku Utama"
            value={form.nama}
            onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
          />
          <Input
            label="Keterangan / Kategori"
            placeholder="cth: Beras, Lauk, Sayur"
            value={form.kategori}
            onChange={(e) => setForm((prev) => ({ ...prev, kategori: e.target.value }))}
          />
          <Input
            label="Nominal (Rp)"
            type="number"
            required
            placeholder="cth: 500000"
            value={form.nominal}
            onChange={(e) => setForm((prev) => ({ ...prev, nominal: e.target.value }))}
          />
          <div className="mini-grid-2">
            <Button variant="secondary" onClick={() => setEditItem(null)}>Batal</Button>
            <Button variant="primary" disabled={!form.nama.trim() || !Number(form.nominal)} onClick={saveBiayaItem}>
              Simpan
            </Button>
          </div>
        </div>
      </Modal>

      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
