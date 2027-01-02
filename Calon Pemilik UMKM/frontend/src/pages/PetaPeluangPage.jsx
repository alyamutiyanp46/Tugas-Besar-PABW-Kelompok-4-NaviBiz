import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Plus,
  Minus,
  Crosshair,
  Users,
  Swords,
  TrendingUp,
  Sparkles,
  Check,
  Bookmark,
  Briefcase,
} from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Badge,
  Button,
  Modal,
  LoadingState,
  ErrorState,
  EmptyState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

const CATEGORIES = ['Umum', 'Kuliner', 'Thrift', 'Retail', 'Fashion', 'Jasa', 'Kecantikan'];

function detectCategoryFromPlan(plan, ide) {
  const combined = `${plan?.namaUsaha || ''} ${plan?.kategoriBisnis || ''} ${ide?.namaUsaha || ''} ${ide?.quizSummary?.bidangUsaha || ''}`.toLowerCase();
  if (combined.includes('thrift') || combined.includes('preloved')) return 'Thrift';
  if (combined.includes('retail') || combined.includes('kelontong') || combined.includes('minimarket') || combined.includes('grosir')) return 'Retail';
  if (combined.includes('kecantikan') || combined.includes('skincare') || combined.includes('nail') || combined.includes('salon')) return 'Kecantikan';
  if (combined.includes('fashion') || combined.includes('pakaian') || combined.includes('butik') || combined.includes('apparel')) return 'Fashion';
  if (combined.includes('jasa') || combined.includes('laundry') || combined.includes('desain')) return 'Jasa';
  if (combined.includes('kuliner') || combined.includes('katering') || combined.includes('makan') || combined.includes('minuman') || combined.includes('bakery')) return 'Kuliner';
  return 'Umum';
}

export function PetaPeluangPage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('Umum');
  const [areas, setAreas] = useState([]);
  const [selected, setSelected] = useState(null);
  const [savedIds, setSavedIds] = useState(() => new Set(calonPemilikService.getSavedLocations().map((l) => l.id)));
  const [bplanLocId, setBplanLocId] = useState(() => calonPemilikService.getSelectedLocation()?.id || '');
  const [detailOpen, setDetailOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadAreas = async (cat) => {
    setLoading(true);
    setError('');
    try {
      const data = await calonPemilikService.getOpportunityAreas({ category: cat });
      setAreas(data);
      setSelected((prev) => data.find((a) => a.id === prev?.id) || data[0] || null);
    } catch (err) {
      setError(err?.message || 'Gagal memuat peta peluang.');
    } finally {
      setLoading(false);
    }
  };

  // Buka peta pada kategori usaha pengguna (termasuk Thrift / Retail / Kuliner / dst)
  useEffect(() => {
    (async () => {
      try {
        const [plan, ide] = await Promise.all([
          calonPemilikService.getBusinessPlan(),
          calonPemilikService.getIdeValidasi(),
        ]);
        const detected = detectCategoryFromPlan(plan, ide);
        if (detected && detected !== 'Umum') {
          setCategory(detected);
        }
      } catch {
        // tetap di kategori Umum
      }
    })();
  }, []);

  useEffect(() => {
    loadAreas(category);
  }, [category]);

  const handleToggleSave = (area) => {
    const res = calonPemilikService.toggleSaveLocation(area);
    setSavedIds(new Set(res.items.map((i) => i.id)));
    setToast(res.saved ? `"${area.name}" disimpan ke Lokasi Tersimpan.` : `"${area.name}" dihapus dari Tersimpan.`);
  };

  const handleChooseForBplan = async (area) => {
    setApplying(true);
    try {
      await calonPemilikService.selectLocationForBplan(area);
      setBplanLocId(area.id);
      setDetailOpen(false);
      setToast(`Lokasi "${area.name}" dimasukkan ke Business Plan!`);
    } catch (err) {
      setToast(err?.message || 'Gagal menyimpan lokasi ke Business Plan.');
    } finally {
      setApplying(false);
    }
  };

  const isSaved = selected ? savedIds.has(selected.id) : false;
  const isChosen = selected ? bplanLocId === selected.id : false;

  return (
    <AppContainer>
      <PageHeader
        title="Peta Peluang Usaha"
        backTo="/dashboard"
        rightAction={
          <button
            type="button"
            className="nb-btn nb-btn--outline nb-btn--sm"
            onClick={() => navigate('/peta/tersimpan')}
            style={{ minHeight: 34, padding: '0 10px', gap: 5 }}
            aria-label="Lihat lokasi tersimpan"
          >
            <Bookmark size={14} fill={savedIds.size > 0 ? 'currentColor' : 'none'} />
            <span>Tersimpan{savedIds.size > 0 ? ` (${savedIds.size})` : ''}</span>
          </button>
        }
      />

      <main className="nb-main-content">
        <div className="nb-chip-scroll" role="tablist" aria-label="Filter kategori peluang">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`nb-chip ${category === cat ? 'is-active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="row-between" style={{ marginTop: -6 }}>
          <span className="text-muted" style={{ fontSize: 'var(--text-xs)' }}>
            {areas.length} titik lokasi ditemukan {category !== 'Umum' ? `untuk ${category}` : ''}
          </span>
          {bplanLocId && (
            <button
              type="button"
              className="auth-link"
              style={{ fontSize: 'var(--text-xs)' }}
              onClick={() => navigate('/bplan')}
            >
              Lihat di B-Plan →
            </button>
          )}
        </div>

        {/* STYLIZED INTERACTIVE MAP */}
        <div className="map-stage" aria-label="Peta peluang area Bandung">
          <div className="map-canvas" style={{ transform: `scale(${zoom})` }}>
            <svg viewBox="0 0 400 290" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="400" height="290" fill="#f5f1e6" />
              <path d="M220 20 Q270 10 310 55 T290 120 Q230 100 220 20Z" fill="#dcecd4" />
              <ellipse cx="185" cy="52" rx="34" ry="18" fill="#cfe6f7" />
              <rect x="20" y="160" width="85" height="65" rx="14" fill="#e5eedc" />
              <rect x="260" y="175" width="120" height="90" rx="16" fill="#ebe5d5" />
              <rect x="65" y="75" width="46" height="34" rx="6" fill="#e9e2d2" />
              <rect x="135" y="120" width="52" height="40" rx="6" fill="#e9e2d2" />
              <rect x="215" y="140" width="40" height="28" rx="6" fill="#e9e2d2" />
              <rect x="305" y="88" width="54" height="38" rx="6" fill="#e9e2d2" />
              <path d="M0 105 Q140 90 400 135" stroke="#ffffff" strokeWidth="10" fill="none" />
              <path d="M0 105 Q140 90 400 135" stroke="#fcd34d" strokeWidth="2.5" strokeDasharray="8 6" fill="none" opacity="0.55" />
              <path d="M120 0 Q145 145 190 290" stroke="#ffffff" strokeWidth="9" fill="none" />
              <path d="M295 0 Q270 135 245 290" stroke="#ffffff" strokeWidth="7" fill="none" />
              <path d="M0 220 Q200 195 400 245" stroke="#ffffff" strokeWidth="8" fill="none" />
              <text x="64" y="45" fill="#7c7361" fontSize="9" fontWeight="700">Dago / Setiabudi</text>
              <text x="158" y="84" fill="#3b82f6" fontSize="8" fontWeight="600">Bandung Pusat</text>
              <text x="275" y="156" fill="#7c7361" fontSize="8" fontWeight="600">Buah Batu</text>
              <text x="165" y="242" fill="#7c7361" fontSize="8" fontWeight="600">Bojongsoang</text>
              <text x="288" y="220" fill="#7c7361" fontSize="8" fontWeight="600">Gedebage</text>
            </svg>

            {areas.map((area) => {
              const isActive = selected?.id === area.id;
              const isAreaSaved = savedIds.has(area.id);
              const isAreaChosen = bplanLocId === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  className={`map-pin ${isActive ? 'is-active' : ''}`}
                  style={{ left: `${area.mapX}%`, top: `${area.mapY}%` }}
                  onClick={() => setSelected(area)}
                  aria-label={`Pilih area ${area.name}`}
                >
                  <span className="map-pin__bubble">
                    {isAreaChosen ? '★ B-Plan' : area.potensi}
                  </span>
                  <MapPin
                    size={isActive ? 28 : 22}
                    fill={
                      isAreaChosen
                        ? 'var(--color-success-600)'
                        : isActive
                          ? 'var(--color-primary-600)'
                          : isAreaSaved
                            ? 'var(--color-warning-500)'
                            : 'var(--color-danger-500)'
                    }
                    color="#ffffff"
                    strokeWidth={1.8}
                  />
                </button>
              );
            })}
          </div>

          <div className="map-controls">
            <button type="button" className="map-ctrl-btn" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(1)))} aria-label="Perbesar peta">
              <Plus size={16} />
            </button>
            <button type="button" className="map-ctrl-btn" onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.2).toFixed(1)))} aria-label="Perkecil peta">
              <Minus size={16} />
            </button>
            <button type="button" className="map-ctrl-btn" onClick={() => setZoom(1)} aria-label="Reset posisi peta">
              <Crosshair size={16} />
            </button>
          </div>
        </div>

        {/* DAFTAR TITIK RINGKAS (agar pengguna mudah memilih antar titik) */}
        {!loading && !error && areas.length > 1 && (
          <div className="nb-chip-scroll" aria-label="Pilih titik lokasi">
            {areas.map((area) => {
              const active = selected?.id === area.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  className={`nb-chip nb-chip--soft ${active ? 'is-active' : ''}`}
                  onClick={() => setSelected(area)}
                >
                  <MapPin size={12} />
                  <span>{area.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {loading && <LoadingState message="Menganalisis peluang area..." rows={2} />}
        {!loading && error && <ErrorState description={error} onRetry={() => loadAreas(category)} />}
        {!loading && !error && !selected && (
          <EmptyState title="Area tidak ditemukan" description="Coba pilih kategori lain untuk melihat peluang usaha." />
        )}

        {!loading && !error && selected && (
          <Card className="stack-4">
            <div className="row-between" style={{ alignItems: 'flex-start' }}>
              <div>
                <h2 className="m-0" style={{ fontSize: 'var(--text-lg)', fontWeight: 800 }}>
                  {selected.name}
                </h2>
                <p className="text-muted m-0 row-center" style={{ marginTop: 4 }}>
                  <MapPin size={13} /> {selected.region}
                </p>
              </div>
              <div className="row-center" style={{ gap: 6 }}>
                {isChosen && <Badge variant="success">Dipakai di B-Plan</Badge>}
                <Badge variant="primary">{selected.category}</Badge>
              </div>
            </div>

            <div className="mini-grid-3">
              <div className="bplan-metric tone-blue">
                <Users size={18} style={{ margin: '0 auto 4px', display: 'block' }} />
                <span className="bplan-metric__label">KEPADATAN</span>
                <span className="bplan-metric__value">{selected.kepadatan}</span>
              </div>
              <div className="bplan-metric tone-pink">
                <Swords size={18} style={{ margin: '0 auto 4px', display: 'block' }} />
                <span className="bplan-metric__label">KOMPETITOR</span>
                <span className="bplan-metric__value">{selected.kompetitor}</span>
              </div>
              <div className="bplan-metric tone-green">
                <TrendingUp size={18} style={{ margin: '0 auto 4px', display: 'block' }} />
                <span className="bplan-metric__label">POTENSI</span>
                <span className="bplan-metric__value">{selected.potensi}</span>
              </div>
            </div>

            <div className="bplan-info-box row-between" style={{ gap: 12 }}>
              <div className="row-center" style={{ gap: 10, alignItems: 'flex-start' }}>
                <span className="smart-menu-card__icon tone-amber" style={{ flexShrink: 0 }}>
                  <Sparkles size={18} />
                </span>
                <div>
                  <strong style={{ display: 'block', color: 'var(--color-text-primary)', fontSize: 'var(--text-sm)', marginBottom: 2 }}>
                    {selected.peluangTitle}
                  </strong>
                  <span>{selected.peluangDesc}</span>
                </div>
              </div>
            </div>

            {/* 2 TOMBOL UTAMA: SIMPAN & PILIH KE B-PLAN */}
            <div className="mini-grid-2">
              <Button
                variant={isSaved ? 'secondary' : 'outline'}
                leftIcon={<Bookmark size={16} fill={isSaved ? 'var(--color-primary-500)' : 'none'} color={isSaved ? 'var(--color-primary-500)' : 'currentColor'} />}
                onClick={() => handleToggleSave(selected)}
              >
                {isSaved ? 'Tersimpan' : 'Simpan Lokasi'}
              </Button>
              <Button
                variant={isChosen ? 'success' : 'primary'}
                loading={applying}
                leftIcon={isChosen ? <Check size={16} /> : <Briefcase size={16} />}
                onClick={() => handleChooseForBplan(selected)}
              >
                {isChosen ? 'Terpilih' : 'Pilih ke B-Plan'}
              </Button>
            </div>

            <Button variant="ghost" size="sm" fullWidth onClick={() => setDetailOpen(true)}>
              Lihat Analisis Lengkap
            </Button>
          </Card>
        )}
      </main>

      <BottomNav />

      <Modal open={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.name}>
        {selected && (
          <div className="stack-3">
            <Badge variant="success">Potensi {selected.potensi} • {selected.category}</Badge>
            <p className="text-sm m-0" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
              {selected.peluangDesc}
            </p>
            <div className="stack-2">
              <strong className="text-sm">Rekomendasi Strategi:</strong>
              {selected.tips.map((tip) => (
                <div key={tip} className="row-center" style={{ alignItems: 'flex-start', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  <Check size={15} color="var(--color-success-600)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{tip}</span>
                </div>
              ))}
            </div>
            <div className="mini-grid-2" style={{ paddingTop: 4 }}>
              <Button
                variant={isSaved ? 'secondary' : 'outline'}
                leftIcon={<Bookmark size={15} fill={isSaved ? 'var(--color-primary-500)' : 'none'} />}
                onClick={() => handleToggleSave(selected)}
              >
                {isSaved ? 'Tersimpan' : 'Simpan'}
              </Button>
              <Button
                variant={isChosen ? 'success' : 'primary'}
                loading={applying}
                onClick={() => handleChooseForBplan(selected)}
              >
                {isChosen ? 'Terpilih' : 'Pilih ke B-Plan'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
