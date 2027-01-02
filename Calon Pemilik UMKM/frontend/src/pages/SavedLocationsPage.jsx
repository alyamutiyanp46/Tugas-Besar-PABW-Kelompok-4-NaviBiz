import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Bookmark, Trash2, Check, Briefcase } from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Badge,
  Button,
  EmptyState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

export function SavedLocationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState(() => calonPemilikService.getSavedLocations());
  const [chosenId, setChosenId] = useState(() => calonPemilikService.getSelectedLocation()?.id || '');
  const [applyingId, setApplyingId] = useState('');
  const [toast, setToast] = useState('');

  const handleRemove = (id, name) => {
    const updated = calonPemilikService.removeSavedLocation(id);
    setItems(updated);
    setToast(`"${name}" dihapus dari lokasi tersimpan.`);
  };

  const handleSelectToBplan = async (area) => {
    setApplyingId(area.id);
    try {
      await calonPemilikService.selectLocationForBplan(area);
      setChosenId(area.id);
      setToast(`"${area.name}" otomatis dimasukkan ke Business Plan!`);
    } catch (err) {
      setToast(err?.message || 'Gagal memasukkan lokasi ke Business Plan.');
    } finally {
      setApplyingId('');
    }
  };

  return (
    <AppContainer>
      <PageHeader
        title="Lokasi Tersimpan"
        subtitle={`${items.length} lokasi pilihanmu`}
        backTo="/peta"
      />

      <main className="nb-main-content">
        {items.length === 0 ? (
          <EmptyState
            icon={<Bookmark size={24} />}
            title="Belum ada lokasi tersimpan"
            description="Jelajahi Peta Peluang Usaha lalu tekan 'Simpan Lokasi' untuk membandingkan lokasi favoritmu di sini."
            actionLabel="Buka Peta Peluang"
            onAction={() => navigate('/peta')}
          />
        ) : (
          <div className="stack-3">
            {items.map((area) => {
              const isChosen = chosenId === area.id;
              return (
                <Card key={area.id} className="stack-3">
                  <div className="row-between" style={{ alignItems: 'flex-start' }}>
                    <div style={{ minWidth: 0 }}>
                      <h2 className="m-0" style={{ fontSize: 'var(--text-md)', fontWeight: 700 }}>
                        {area.name}
                      </h2>
                      <p className="text-muted m-0 row-center" style={{ marginTop: 3 }}>
                        <MapPin size={12} /> {area.region}
                      </p>
                    </div>
                    <div className="row-center" style={{ gap: 6, flexShrink: 0 }}>
                      {isChosen && <Badge variant="success">Dipakai</Badge>}
                      <Badge variant="primary">{area.category}</Badge>
                    </div>
                  </div>

                  <div className="mini-grid-3">
                    <div className="bplan-metric tone-blue">
                      <span className="bplan-metric__label">KEPADATAN</span>
                      <span className="bplan-metric__value" style={{ fontSize: 'var(--text-xs)' }}>{area.kepadatan}</span>
                    </div>
                    <div className="bplan-metric tone-pink">
                      <span className="bplan-metric__label">KOMPETITOR</span>
                      <span className="bplan-metric__value" style={{ fontSize: 'var(--text-xs)' }}>{area.kompetitor}</span>
                    </div>
                    <div className="bplan-metric tone-green">
                      <span className="bplan-metric__label">POTENSI</span>
                      <span className="bplan-metric__value" style={{ fontSize: 'var(--text-xs)' }}>{area.potensi}</span>
                    </div>
                  </div>

                  <div className="bplan-info-box">
                    <strong style={{ display: 'block', color: 'var(--color-text-primary)', marginBottom: 2 }}>
                      {area.peluangTitle}
                    </strong>
                    <span>{area.peluangDesc}</span>
                  </div>

                  <div className="row-between" style={{ gap: 8 }}>
                    <Button
                      variant={isChosen ? 'success' : 'primary'}
                      size="sm"
                      fullWidth
                      loading={applyingId === area.id}
                      leftIcon={isChosen ? <Check size={15} /> : <Briefcase size={15} />}
                      onClick={() => handleSelectToBplan(area)}
                    >
                      {isChosen ? 'Aktif di B-Plan' : 'Pilih ke B-Plan'}
                    </Button>
                    <Button
                      variant="danger-soft"
                      size="sm"
                      leftIcon={<Trash2 size={14} />}
                      onClick={() => handleRemove(area.id, area.name)}
                      aria-label={`Hapus ${area.name}`}
                    >
                      Hapus
                    </Button>
                  </div>
                </Card>
              );
            })}

            {chosenId && (
              <Button variant="outline" fullWidth onClick={() => navigate('/bplan')}>
                Lihat Business Plan
              </Button>
            )}
          </div>
        )}
      </main>

      <BottomNav />
      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
