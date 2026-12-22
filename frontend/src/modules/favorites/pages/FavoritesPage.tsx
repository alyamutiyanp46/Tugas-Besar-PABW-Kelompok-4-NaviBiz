import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { TopBar } from '../../../shared/components/AppHeader';
import { ImagePlaceholder, Rating } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useToast } from '../../../shared/context/ToastContext';
import { favoriteService } from '../services/favoriteService';
import { getErrorMessage } from '../../../shared/services/api';
import type { Umkm } from '../../../shared/types/entities';

/** Sub-halaman profil — UMKM Favorit. */
export default function FavoritesPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useAsync<Umkm[]>(() => favoriteService.listFavorites(), []);

  const removeFavorite = async (umkm: Umkm) => {
    try {
      await favoriteService.toggleFavorite(umkm.id);
      setData((prev) => (prev ?? []).filter((item) => item.id !== umkm.id));
      toast(`${umkm.name} dihapus dari favorit.`, 'success');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="page">
      <TopBar title="UMKM Favorit" />

      <main className="page-content stack" style={{ gap: 12 }}>
        {loading && <LoadingState label="Memuat favorit" rows={2} />}
        {error && !loading && <ErrorState message={error} onRetry={reload} />}

        {!loading && !error && data && (
          <>
            {data.length === 0 ? (
              <EmptyState
                icon="favorite_border"
                title="Belum ada UMKM favorit"
                description="Simpan UMKM yang kamu suka agar mudah ditemukan kembali."
                actionLabel="Cari UMKM"
                onAction={() => navigate('/cari')}
              />
            ) : (
              data.map((umkm) => (
                <div className="umkm-card" key={umkm.id}>
                  <button
                    type="button"
                    className="row grow"
                    style={{ textAlign: 'left', gap: 14, minWidth: 0 }}
                    onClick={() => navigate(`/umkm/${umkm.id}`)}
                  >
                    <ImagePlaceholder icon={umkm.imageIcon} accent={umkm.accent} size={80} radius={12} />
                    <span className="umkm-card__body">
                      <span className="umkm-card__top">
                        <span className="umkm-card__name truncate">{umkm.name}</span>
                        <Rating value={umkm.rating} />
                      </span>
                      <span className="text-xs text-secondary">{umkm.category}</span>
                      <span className="umkm-card__meta">
                        <Icon name="location_on" size={14} />
                        {umkm.distanceKm.toLocaleString('id-ID')}km • {umkm.area}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    aria-label={`Hapus ${umkm.name} dari favorit`}
                    onClick={() => removeFavorite(umkm)}
                  >
                    <Icon name="favorite" size={22} filled />
                  </button>
                </div>
              ))
            )}
          </>
        )}
      </main>
    </div>
  );
}
