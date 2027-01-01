import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { SearchField } from '../../../shared/components/SearchField';
import { SectionHeader, ImagePlaceholder, Rating, Card } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { BottomNav } from '../../../shared/components/BottomNav';
import { LocationDialog } from '../../../shared/components/LocationDialog';
import { useAsync } from '../../../shared/hooks/useAsync';
import { getGrantedLocation, hasUserLocation, resolveLocationName, useLocationPrompt } from '../../../shared/hooks/useLocationPrompt';
import { useToast } from '../../../shared/context/ToastContext';
import { useAuth } from '../../auth/context/AuthContext';
import { useCart } from '../../cart/context/CartContext';
import { homeService } from '../services/homeService';
import { catalogService } from '../../catalog/services/catalogService';
import { notificationService } from '../../notifications/services/notificationService';
import { profileService } from '../../profile/services/profileService';
/** Screen 3 — Beranda (Figma hal. 3). */
export default function HomePage() {
    const navigate = useNavigate();
    const { user, setUser } = useAuth();
    const { itemCount } = useCart();
    const { toast } = useToast();
    const syncLocation = useCallback(async (coords) => {
        if (!user || !coords)
            return;
        const location = coords.name ?? await resolveLocationName(coords.lat, coords.lng);
        const payload = {
            name: user.name,
            email: user.email,
            phone: (user.phone ?? '').replace(/\D/g, ''),
            location,
            avatarUrl: user.avatarUrl ?? null,
        };
        try {
            const updated = await profileService.updateProfile(payload);
            setUser(updated);
        }
        catch {
            // Tetap tampilkan lokasi di perangkat walau sinkronisasi profil gagal.
            setUser({ ...user, location });
        }
    }, [user, setUser]);
    const handleLocationGranted = useCallback(async (coords) => {
        await syncLocation(coords);
        toast('Lokasi berhasil diaktifkan.', 'success');
    }, [syncLocation, toast]);
    const hasLocation = hasUserLocation(user?.location);
    const { open: locationOpen, requesting: locationLoading, manual: locationManual, error: locationError, requestLocation, dismiss: dismissLocation, submitManual: submitManualLocation, clearError: clearLocationError, } = useLocationPrompt({
        onGranted: handleLocationGranted,
        skip: hasLocation,
    });
    const syncedLocationRef = useRef(false);
    useEffect(() => {
        if (syncedLocationRef.current || !user)
            return;
        if (hasUserLocation(user.location))
            return;
        const granted = getGrantedLocation();
        if (!granted)
            return;
        syncedLocationRef.current = true;
        syncLocation(granted).catch(() => { });
    }, [user, syncLocation]);
    const [query, setQuery] = useState('');
    const { data, loading, error, reload } = useAsync(async () => {
        const [categories, nearby, unread] = await Promise.all([
            homeService.getCategories(),
            catalogService.listUmkm({ radiusKm: 2, sort: 'terdekat', pageSize: 3 }),
            notificationService.getUnreadNotificationCount(),
        ]);
        return { categories, nearby, unread };
    }, []);
    const handleSearch = () => {
        const q = query.trim();
        navigate(q ? `/cari?q=${encodeURIComponent(q)}` : '/cari');
    };
    return (<div className="page">
      <header className="app-header home-header">
        <div className="grow">
          <p className="location-label">Lokasi Sekarang</p>
          <button type="button" className="location-value" aria-label="Ubah lokasi" onClick={() => navigate('/cari?filter=1')}>
            <span className="location-value__text truncate">{user?.location ?? 'Sudirman, Jakarta'}</span>
            <Icon name="expand_more" size={18}/>
          </button>
        </div>
        <button type="button" className={`icon-btn${data?.unread ? ' notif-dot' : ''}`} aria-label={`Notifikasi${data?.unread ? `, ${data.unread} belum dibaca` : ''}`} onClick={() => navigate('/notifikasi')}>
          <Icon name="notifications" size={24}/>
        </button>
        <button type="button" className="icon-btn home-cart-btn" aria-label={`Buka keranjang${itemCount ? `, ${itemCount} item` : ''}`} onClick={() => navigate('/keranjang')}>
          <Icon name="shopping_bag" size={24}/>
          {itemCount > 0 && <span className="home-cart-count">{itemCount > 99 ? '99+' : itemCount}</span>}
        </button>
      </header>

      <main className="page-content home-content stack" style={{ gap: 20 }}>
        <SearchField value={query} onChange={setQuery} placeholder="Cari UMKM Terdekat" onSubmit={handleSearch} actionIcon="tune" actionLabel="Filter pencarian" onAction={() => navigate('/cari?filter=1')}/>

        {loading && <LoadingState label="Memuat beranda" rows={3}/>}

        {error && !loading && <ErrorState message={error} onRetry={reload}/>}

        {data && !loading && !error && (<>
            <section>
              <SectionHeader title="Kategori Populer" actionLabel="Lihat Semua" onAction={() => navigate('/cari')}/>
              {data.categories.length === 0 ? (<EmptyState icon="category" title="Kategori belum tersedia"/>) : (<div className="category-grid">
                  {data.categories.map((category) => (<button key={category.id} type="button" className="category-tile" onClick={() => navigate(`/cari?category=${encodeURIComponent(category.name)}`)}>
                      <span className={`category-tile__icon category-tile__icon--${category.tone}`}>
                        <Icon name={category.icon} size={28}/>
                      </span>
                      <span className="category-tile__label">{category.name}</span>
                    </button>))}
                </div>)}
            </section>

            <section>
              <SectionHeader title="UMKM Terdekat" meta={<span className="section-header__meta">
                    <Icon name="location_on" size={16}/>
                    Radius 2km
                  </span>}/>
              {data.nearby.items.length === 0 ? (<Card>
                  <EmptyState icon="storefront" title="Belum ada UMKM di sekitarmu" description="Coba perluas radius pencarian." actionLabel="Cari UMKM" onAction={() => navigate('/cari')}/>
                </Card>) : (<div className="stack">
                  {data.nearby.items.map((umkm) => (<button key={umkm.id} type="button" className="umkm-card" onClick={() => navigate(`/umkm/${umkm.id}`)}>
                      <ImagePlaceholder icon={umkm.imageIcon} accent={umkm.accent} size={96} radius={18}/>
                      <span className="umkm-card__body">
                        <span className="umkm-card__top">
                          <span className="umkm-card__name truncate">{umkm.name}</span>
                          <Rating value={umkm.rating}/>
                        </span>
                        <span className="umkm-card__tags">
                          {umkm.tags.map((tag) => (<span key={tag} className="umkm-card__tag">
                              {tag}
                            </span>))}
                        </span>
                        <span className="umkm-card__meta">
                          <Icon name="location_on" size={14}/>
                          {umkm.distanceKm.toLocaleString('id-ID')}km • {umkm.area}
                        </span>
                      </span>
                      <Icon name="chevron_right" size={20} className="text-muted"/>
                    </button>))}
                </div>)}
            </section>
          </>)}
      </main>

      <BottomNav />

      <LocationDialog open={locationOpen} loading={locationLoading} manual={locationManual} error={locationError} onActivate={requestLocation} onDismiss={dismissLocation} onSubmitManual={submitManualLocation} onClearError={clearLocationError}/>
    </div>);
}
