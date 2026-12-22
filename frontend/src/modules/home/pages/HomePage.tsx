import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { SearchField } from '../../../shared/components/SearchField';
import { SectionHeader, ImagePlaceholder, Rating, Card } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';
import { BottomNav } from '../../../shared/components/BottomNav';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useAuth } from '../../auth/context/AuthContext';
import { homeService } from '../services/homeService';
import { catalogService } from '../../catalog/services/catalogService';
import { notificationService } from '../../notifications/services/notificationService';
import type { Category, Promo, Umkm, Paginated } from '../../../shared/types/entities';

interface HomeData {
  categories: Category[];
  promo: Promo | null;
  nearby: Paginated<Umkm>;
  unread: number;
}

/** Screen 3 — Beranda (Figma hal. 3). */
export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [chatOpen, setChatOpen] = useState(false);

  const { data, loading, error, reload } = useAsync<HomeData>(async () => {
    const [categories, promo, nearby, unread] = await Promise.all([
      homeService.getCategories(),
      homeService.getPromo(),
      catalogService.listUmkm({ radiusKm: 2, sort: 'terdekat', pageSize: 3 }),
      notificationService.getUnreadNotificationCount(),
    ]);
    return { categories, promo, nearby, unread };
  }, []);

  const handleSearch = () => {
    const q = query.trim();
    navigate(q ? `/cari?q=${encodeURIComponent(q)}` : '/cari');
  };

  return (
    <div className="page">
      <header className="app-header home-header">
        <button
          type="button"
          className="icon-btn"
          aria-label="Buka menu"
          onClick={() => navigate('/profil')}
        >
          <Icon name="menu" size={26} />
        </button>
        <div className="grow">
          <p className="location-label">Lokasi Sekarang</p>
          <button
            type="button"
            className="location-value"
            aria-label="Ubah lokasi"
            onClick={() => navigate('/cari?filter=1')}
          >
            {user?.location ?? 'Sudirman, Jakarta'}
            <Icon name="expand_more" size={18} />
          </button>
        </div>
        <button
          type="button"
          className={`icon-btn${data?.unread ? ' notif-dot' : ''}`}
          aria-label={`Notifikasi${data?.unread ? `, ${data.unread} belum dibaca` : ''}`}
          onClick={() => navigate('/notifikasi')}
        >
          <Icon name="notifications" size={24} />
        </button>
      </header>

      <main className="page-content stack" style={{ gap: 20 }}>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Cari UMKM Terdekat"
          onSubmit={handleSearch}
          actionIcon="tune"
          actionLabel="Filter pencarian"
          onAction={() => navigate('/cari?filter=1')}
        />

        {loading && <LoadingState label="Memuat beranda" rows={3} />}

        {error && !loading && <ErrorState message={error} onRetry={reload} />}

        {data && !loading && !error && (
          <>
            <section>
              <SectionHeader
                title="Kategori Populer"
                actionLabel="Lihat Semua"
                onAction={() => navigate('/cari')}
              />
              {data.categories.length === 0 ? (
                <EmptyState icon="category" title="Kategori belum tersedia" />
              ) : (
                <div className="category-grid">
                  {data.categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      className="category-tile"
                      onClick={() => navigate(`/cari?category=${encodeURIComponent(category.name)}`)}
                    >
                      <span className={`category-tile__icon category-tile__icon--${category.tone}`}>
                        <Icon name={category.icon} size={28} />
                      </span>
                      <span className="category-tile__label">{category.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {data.promo && (
              <button
                type="button"
                className="promo-card"
                onClick={() => navigate(`/cari?q=${encodeURIComponent('Warung Bu Siti')}`)}
              >
                <Icon name="local_offer" size={64} className="promo-card__icon" />
                <span className="promo-card__badge">{data.promo.badge}</span>
                <span className="promo-card__title">{data.promo.title}</span>
                <span className="promo-card__subtitle">{data.promo.subtitle}</span>
              </button>
            )}

            <section>
              <SectionHeader
                title="UMKM Terdekat"
                meta={
                  <span className="section-header__meta">
                    <Icon name="location_on" size={16} />
                    Radius 2km
                  </span>
                }
              />
              {data.nearby.items.length === 0 ? (
                <Card>
                  <EmptyState
                    icon="storefront"
                    title="Belum ada UMKM di sekitarmu"
                    description="Coba perluas radius pencarian."
                    actionLabel="Cari UMKM"
                    onAction={() => navigate('/cari')}
                  />
                </Card>
              ) : (
                <div className="stack">
                  {data.nearby.items.map((umkm) => (
                    <button
                      key={umkm.id}
                      type="button"
                      className="umkm-card"
                      onClick={() => navigate(`/umkm/${umkm.id}`)}
                    >
                      <ImagePlaceholder icon={umkm.imageIcon} accent={umkm.accent} size={96} radius={12} />
                      <span className="umkm-card__body">
                        <span className="umkm-card__top">
                          <span className="umkm-card__name truncate">{umkm.name}</span>
                          <Rating value={umkm.rating} />
                        </span>
                        <span className="umkm-card__tags">
                          {umkm.tags.map((tag) => (
                            <span key={tag} className="umkm-card__tag">
                              {tag}
                            </span>
                          ))}
                        </span>
                        <span className="umkm-card__meta">
                          <Icon name="location_on" size={14} />
                          {umkm.distanceKm.toLocaleString('id-ID')}km • {umkm.area}
                        </span>
                      </span>
                      <Icon name="chevron_right" size={20} className="text-muted" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <button
        type="button"
        className="floating-chat"
        aria-label="Chat bantuan NaviBiz"
        onClick={() => setChatOpen(true)}
      >
        <Icon name="chat_bubble" size={22} />
      </button>

      <BottomNav />

      <BottomSheet open={chatOpen} onClose={() => setChatOpen(false)} title="Chat NaviBiz">
        <div className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <span className="state__icon">
            <Icon name="support_agent" size={30} />
          </span>
          <p className="state__title">Butuh bantuan?</p>
          <p className="state__desc">
            Tim dukungan NaviBiz siap membantu pesanan atau kendala akunmu. Fitur chat akan terhubung ke
            backend pada tahap berikutnya.
          </p>
          <Button block onClick={() => setChatOpen(false)}>
            Tutup
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
