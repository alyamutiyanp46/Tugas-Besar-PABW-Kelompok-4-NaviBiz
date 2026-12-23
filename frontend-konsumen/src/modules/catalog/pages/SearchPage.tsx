import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { TopBar } from '../../../shared/components/AppHeader';
import { SearchField } from '../../../shared/components/SearchField';
import { Chip, ImagePlaceholder, Badge, Card } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { BottomNav } from '../../../shared/components/BottomNav';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';
import { useAsync, useDebouncedValue } from '../../../shared/hooks/useAsync';
import { catalogService } from '../services/catalogService';
import type { UmkmListParams } from '../../../shared/types/entities';

const CATEGORY_OPTIONS = ['Semua', 'Makanan', 'Jasa', 'Kerajinan', 'Lainnya', 'Kuliner', 'Kafe'];
const RADIUS_OPTIONS = [1, 2, 5];
const SORT_OPTIONS: Array<{ id: NonNullable<UmkmListParams['sort']>; label: string }> = [
  { id: 'terdekat', label: 'Terdekat' },
  { id: 'rating', label: 'Rating Tertinggi' },
  { id: 'populer', label: 'Terpopuler' },
];

/** Screen 5 — Cari UMKM (Figma hal. 5). */
export default function SearchPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const debouncedQuery = useDebouncedValue(query, 350);
  const [category, setCategory] = useState(searchParams.get('category') ?? 'Semua');
  const [radiusKm, setRadiusKm] = useState<number | undefined>(undefined);
  const [openNow, setOpenNow] = useState(false);
  const [sort, setSort] = useState<NonNullable<UmkmListParams['sort']>>('terdekat');
  const [view, setView] = useState<'list' | 'map'>('list');
  const [pageSize, setPageSize] = useState(4);
  const [filterOpen, setFilterOpen] = useState(searchParams.get('filter') === '1');
  const [sortOpen, setSortOpen] = useState(false);

  // Sinkronkan query/category dari URL (mis. klik kategori di Beranda).
  useEffect(() => {
    const urlQ = searchParams.get('q');
    if (urlQ !== null) setQuery(urlQ);
    const urlCategory = searchParams.get('category');
    if (urlCategory) setCategory(urlCategory);
    if (searchParams.get('filter') === '1') setFilterOpen(true);
  }, [searchParams]);

  const { data, loading, error, reload } = useAsync(
    () =>
      catalogService.listUmkm({
        search: debouncedQuery,
        category: category === 'Semua' ? undefined : category,
        radiusKm,
        openNow,
        sort,
        page: 1,
        pageSize,
      }),
    [debouncedQuery, category, radiusKm, openNow, sort, pageSize],
  );

  const activeFilters = useMemo(() => {
    const list: Array<{ label: string; onClear: () => void }> = [];
    if (radiusKm) list.push({ label: `Radius ${radiusKm} km`, onClear: () => setRadiusKm(undefined) });
    if (category !== 'Semua') list.push({ label: category, onClear: () => setCategory('Semua') });
    if (openNow) list.push({ label: 'Buka Sekarang', onClear: () => setOpenNow(false) });
    return list;
  }, [radiusKm, category, openNow]);

  const clearFilters = () => {
    setCategory('Semua');
    setRadiusKm(undefined);
    setOpenNow(false);
    setSort('terdekat');
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  const applySearch = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (query.trim()) next.set('q', query.trim());
        else next.delete('q');
        next.delete('filter');
        return next;
      },
      { replace: true },
    );
    setFilterOpen(false);
  };

  return (
    <div className="page">
      <TopBar
        title="Cari UMKM"
        right={
          <button
            type="button"
            className="icon-btn"
            aria-label="Buka filter"
            onClick={() => setFilterOpen(true)}
          >
            <Icon name="tune" size={22} />
          </button>
        }
      />

      <main className="page-content stack" style={{ gap: 12 }}>
        <SearchField
          value={query}
          onChange={(value) => {
            setQuery(value);
            setPageSize(4);
          }}
          placeholder="Cari UMKM atau layanan..."
          onSubmit={applySearch}
          actionIcon="tune"
          actionLabel="Filter"
          onAction={() => setFilterOpen(true)}
        />

        <div className="row-between">
          <h2 className="section-header__title" style={{ fontSize: 'var(--text-xl)' }}>
            Hasil Pencarian
          </h2>
          {(activeFilters.length > 0 || query) && (
            <button type="button" className="section-header__link text-error" onClick={clearFilters}>
              Hapus Semua Filter
            </button>
          )}
        </div>

        <div className="filter-row">
          <div className="hstack-scroll grow" style={{ marginInline: 0, paddingInline: 0 }}>
            {activeFilters.map((filter) => (
              <Chip key={filter.label} selected iconRight="close" onClick={filter.onClear}>
                {filter.label}
              </Chip>
            ))}
            {activeFilters.length === 0 && (
              <Chip variant="outline" icon="tune" onClick={() => setFilterOpen(true)}>
                Filter
              </Chip>
            )}
          </div>
          <div className="filter-row__toggle" role="group" aria-label="Mode tampilan">
            <button
              type="button"
              className={view === 'map' ? 'is-active' : ''}
              onClick={() => setView('map')}
              aria-pressed={view === 'map'}
            >
              <Icon name="map" size={14} />
              Peta
            </button>
            <button
              type="button"
              className={view === 'list' ? 'is-active' : ''}
              onClick={() => setView('list')}
              aria-pressed={view === 'list'}
            >
              <Icon name="view_list" size={14} />
              List
            </button>
          </div>
        </div>

        <div className="row-between">
          <p className="text-xs text-muted">
            {data ? `${data.total} UMKM ditemukan` : 'Mencari UMKM...'}
          </p>
          <button type="button" className="section-header__link" onClick={() => setSortOpen(true)}>
            <Icon name="sort" size={16} />
            &nbsp;Urutkan
          </button>
        </div>

        {loading && <LoadingState label="Memuat hasil pencarian" rows={2} />}

        {error && !loading && <ErrorState message={error} onRetry={reload} />}

        {!loading && !error && data && view === 'map' && (
          <div className="map-placeholder">
            <Icon name="map" size={44} />
            <p className="weight-semibold">Peta Lokasi UMKM</p>
            <p className="text-sm">
              {data.total > 0
                ? `${data.total} UMKM ditemukan di sekitar lokasimu.`
                : 'Belum ada UMKM pada filter ini.'}
            </p>
            <p className="text-xs text-muted">
              Tampilan peta interaktif akan terhubung ke layanan peta pada tahap berikutnya.
            </p>
          </div>
        )}

        {!loading && !error && data && view === 'list' && (
          <>
            {data.items.length === 0 ? (
              <Card>
                <EmptyState
                  icon="search_off"
                  title="UMKM tidak ditemukan"
                  description="Coba kata kunci lain atau hapus beberapa filter."
                  actionLabel="Hapus Filter"
                  onAction={clearFilters}
                />
              </Card>
            ) : (
              <div className="stack" style={{ gap: 16 }}>
                {data.items.map((umkm) => (
                  <article className="result-card" key={umkm.id}>
                    <div className="result-card__media" style={{ background: umkm.accent }}>
                      <ImagePlaceholder icon={umkm.imageIcon} accent="transparent" size={96} />
                      <span className="result-card__rating">
                        <Icon name="star" size={14} filled />
                        {umkm.rating.toFixed(1)}
                      </span>
                      <span className="result-card__category">
                        <Badge tone="purple-solid">{umkm.category.toUpperCase()}</Badge>
                      </span>
                    </div>
                    <div className="result-card__body">
                      <h3 className="result-card__title">{umkm.name}</h3>
                      <p className="result-card__loc">
                        <Icon name="location_on" size={14} />
                        {umkm.address} • {umkm.distanceKm.toLocaleString('id-ID')} km
                      </p>
                      <div className="result-card__footer">
                        <span className="result-card__price">{umkm.priceRange}</span>
                        <button
                          type="button"
                          className="result-card__link"
                          onClick={() => navigate(`/umkm/${umkm.id}`)}
                        >
                          Detail
                          <Icon name="chevron_right" size={18} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
                {data.total > data.items.length && (
                  <Button variant="secondary" block icon="expand_more" onClick={() => setPageSize((n) => n + 4)}>
                    Muat Lebih Banyak ({data.items.length} dari {data.total})
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <BottomNav />

      <BottomSheet open={filterOpen} onClose={() => setFilterOpen(false)} title="Filter Pencarian">
        <div className="stack" style={{ gap: 18 }}>
          <div>
            <p className="field-label" style={{ marginBottom: 8 }}>
              Kategori
            </p>
            <div className="hstack-scroll" style={{ marginInline: 0, paddingInline: 0 }}>
              {CATEGORY_OPTIONS.map((option) => (
                <Chip key={option} selected={category === option} onClick={() => setCategory(option)}>
                  {option}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="field-label" style={{ marginBottom: 8 }}>
              Radius
            </p>
            <div className="hstack-scroll" style={{ marginInline: 0, paddingInline: 0 }}>
              {RADIUS_OPTIONS.map((radius) => (
                <Chip
                  key={radius}
                  selected={radiusKm === radius}
                  icon="location_on"
                  onClick={() => setRadiusKm(radiusKm === radius ? undefined : radius)}
                >
                  Radius {radius} km
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="field-label" style={{ marginBottom: 8 }}>
              Urutkan
            </p>
            <div className="hstack-scroll" style={{ marginInline: 0, paddingInline: 0 }}>
              {SORT_OPTIONS.map((option) => (
                <Chip key={option.id} selected={sort === option.id} onClick={() => setSort(option.id)}>
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="toggle-row"
            onClick={() => setOpenNow((v) => !v)}
            aria-pressed={openNow}
          >
            <span>
              <span className="toggle-row__label" style={{ display: 'block' }}>
                Buka Sekarang
              </span>
              <span className="toggle-row__desc">Hanya tampilkan UMKM yang sedang buka</span>
            </span>
            <span className={`switch${openNow ? ' is-on' : ''}`} aria-hidden="true" />
          </button>
          <div className="row" style={{ gap: 10 }}>
            <Button variant="secondary" block onClick={clearFilters}>
              Reset
            </Button>
            <Button block onClick={applySearch}>
              Terapkan
            </Button>
          </div>
        </div>
      </BottomSheet>

      <BottomSheet open={sortOpen} onClose={() => setSortOpen(false)} title="Urutkan">
        <div className="stack" style={{ gap: 8 }}>
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className="payment-row"
              style={{ borderRadius: 12 }}
              onClick={() => {
                setSort(option.id);
                setSortOpen(false);
              }}
            >
              <span className="grow weight-semibold">{option.label}</span>
              <span className={`radio-dot${sort === option.id ? ' is-checked' : ''}`} />
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
