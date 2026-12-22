import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { Rating, ImagePlaceholder, SectionHeader, Badge, Avatar, Card, Tabs } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useCart } from '../../cart/context/CartContext';
import { formatRupiah } from '../../../shared/utils/format';
import { useToast } from '../../../shared/context/ToastContext';
import { catalogService } from '../services/catalogService';
import { favoriteService } from '../../favorites/services/favoriteService';
import { getErrorMessage } from '../../../shared/services/api';
import type { Product, Review, Umkm } from '../../../shared/types/entities';

interface DetailData {
  umkm: Umkm;
  products: Product[];
  reviews: Review[];
}

const TABS = [
  { id: 'produk', label: 'Produk' },
  { id: 'ulasan', label: 'Ulasan' },
  { id: 'info', label: 'Info' },
];

/** Screen 6 — Detail UMKM (Figma hal. 6 & 25/34). */
export default function UmkmDetailPage() {
  const { umkmId = '' } = useParams();
  const navigate = useNavigate();
  const { addItem, itemCount } = useCart();
  const { toast } = useToast();
  const [tab, setTab] = useState('produk');
  const [favoriteBusy, setFavoriteBusy] = useState(false);

  const { data, loading, error, reload, setData } = useAsync<DetailData>(async () => {
    const [umkm, productsPage, reviews] = await Promise.all([
      catalogService.getUmkm(umkmId),
      catalogService.listProducts(umkmId, { pageSize: 20 }),
      catalogService.listUmkmReviews(umkmId),
    ]);
    return { umkm, products: productsPage.items, reviews };
  }, [umkmId]);

  const toggleFavorite = async () => {
    if (!data || favoriteBusy) return;
    setFavoriteBusy(true);
    try {
      const isFavorite = await favoriteService.toggleFavorite(data.umkm.id);
      setData((prev) => (prev ? { ...prev, umkm: { ...prev.umkm, isFavorite } } : prev));
      toast(isFavorite ? 'Ditambahkan ke UMKM favorit.' : 'Dihapus dari UMKM favorit.', 'success');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setFavoriteBusy(false);
    }
  };

  const quickAdd = (product: Product) => {
    if (!data) return;
    if (product.optionGroups.length > 0) {
      navigate(`/umkm/${umkmId}/produk/${product.id}`);
      return;
    }
    addItem({
      productId: product.id,
      umkmId: data.umkm.id,
      umkmName: data.umkm.name,
      name: product.name,
      basePrice: product.price,
      quantity: 1,
      selectedOptions: [],
      imageIcon: product.imageIcon,
      accent: product.accent,
    });
    toast(`${product.name} ditambahkan ke keranjang.`, 'success');
  };

  if (loading) {
    return (
      <div className="page">
        <div className="page-content" style={{ paddingTop: 24 }}>
          <LoadingState label="Memuat detail UMKM" rows={3} />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page">
        <div className="page-content" style={{ paddingTop: 24 }}>
          <ErrorState message={error ?? 'UMKM tidak ditemukan.'} onRetry={reload} />
          <Button variant="secondary" block onClick={() => navigate('/cari')}>
            Kembali ke Pencarian
          </Button>
        </div>
      </div>
    );
  }

  const { umkm, products, reviews } = data;
  const featured = products.filter((p) => p.featured);
  const listProducts = featured.length > 0 ? featured : products;

  return (
    <div className="page">
      <div className="umkm-hero" style={{ background: `linear-gradient(160deg, ${umkm.accent}, #ffffff 140%)` }}>
        <ImagePlaceholder icon={umkm.imageIcon} accent="transparent" size={120} radius={28} />
        <div className="umkm-hero__actions">
          <button type="button" className="icon-btn icon-btn--surface icon-btn--round" aria-label="Kembali" onClick={() => navigate(-1)}>
            <Icon name="arrow_back" size={22} />
          </button>
          <div className="row" style={{ gap: 8 }}>
            <button
              type="button"
              className="icon-btn icon-btn--surface icon-btn--round"
              aria-label="Buka keranjang"
              onClick={() => navigate('/keranjang')}
              style={{ position: 'relative' }}
            >
              <Icon name="shopping_bag" size={22} />
              {itemCount > 0 && (
                <span
                  className="badge badge--cyan badge--rounded"
                  style={{ position: 'absolute', top: -4, right: -4, padding: '1px 5px', fontSize: 10 }}
                >
                  {itemCount}
                </span>
              )}
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--surface icon-btn--round"
              aria-label={umkm.isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              aria-pressed={Boolean(umkm.isFavorite)}
              onClick={toggleFavorite}
              disabled={favoriteBusy}
            >
              <Icon name="bookmark" size={22} filled={Boolean(umkm.isFavorite)} />
            </button>
          </div>
        </div>
      </div>

      <div className="umkm-sheet">
        <div className="umkm-title-row">
          <h1 className="umkm-title">{umkm.name}</h1>
          <Badge tone="cyan" rounded>
            <Icon name="star" size={14} filled />
            {umkm.rating.toFixed(1)}
          </Badge>
        </div>

        <div className="umkm-status-row">
          <span className="row" style={{ gap: 4 }}>
            <Icon name="near_me" size={16} />
            {umkm.distanceKm.toLocaleString('id-ID')} km
          </span>
          <span className={`umkm-status${umkm.openNow ? '' : ' umkm-status--closed'}`}>
            <Icon name="schedule" size={16} />
            {umkm.openNow ? 'Buka Sekarang' : 'Tutup'}
          </span>
        </div>

        <div className="umkm-meta-grid">
          <div className="umkm-info-box">
            <p className="umkm-info-box__label">Jam Operasional</p>
            <p className="umkm-info-box__value">{umkm.hours}</p>
          </div>
          <div className="umkm-info-box">
            <p className="umkm-info-box__label">Kontak</p>
            <p className="umkm-info-box__value">{umkm.phone}</p>
          </div>
        </div>

        <p className="umkm-address">{umkm.address}</p>

        <div className="umkm-tabs">
          <Tabs items={TABS} active={tab} onChange={setTab} ariaLabel="Informasi UMKM" />
        </div>

        <div className="umkm-tab-panel">
          {tab === 'produk' && (
            <section>
              <SectionHeader title="Produk Unggulan" large />
              {listProducts.length === 0 ? (
                <EmptyState
                  icon="inventory_2"
                  title="Belum ada produk"
                  description="UMKM ini belum menambahkan produk."
                />
              ) : (
                listProducts.map((product) => (
                  <div
                    key={product.id}
                    className="product-row"
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/umkm/${umkmId}/produk/${product.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        navigate(`/umkm/${umkmId}/produk/${product.id}`);
                      }
                    }}
                  >
                    <ImagePlaceholder icon={product.imageIcon} accent={product.accent} size={96} radius={12} />
                    <div className="product-row__body">
                      <span className="product-row__name">{product.name}</span>
                      <span className="product-row__desc clamp-2">{product.description}</span>
                      <span className="product-row__price">{formatRupiah(product.price)}</span>
                    </div>
                    <button
                      type="button"
                      className="product-add-btn"
                      aria-label={`Tambah ${product.name} ke keranjang`}
                      onClick={(event) => {
                        event.stopPropagation();
                        quickAdd(product);
                      }}
                    >
                      <Icon name="add" size={20} />
                    </button>
                  </div>
                ))
              )}
            </section>
          )}

          {tab === 'ulasan' && (
            <section>
              <SectionHeader title={`Ulasan (${reviews.length})`} />
              {reviews.length === 0 ? (
                <EmptyState icon="rate_review" title="Belum ada ulasan" description="Jadilah yang pertama memberi ulasan." />
              ) : (
                reviews.map((review) => (
                  <article className="review-card" key={review.id}>
                    <div className="row">
                      <Avatar name={review.authorName} color={review.authorColor} size="md" />
                      <div className="grow">
                        <p className="weight-semibold">{review.authorName}</p>
                        <p className="text-xs text-muted">{review.timeAgo}</p>
                      </div>
                      <Rating value={review.rating} />
                    </div>
                    <p className="review-card__body">{review.body}</p>
                  </article>
                ))
              )}
            </section>
          )}

          {tab === 'info' && (
            <section className="stack" style={{ gap: 12 }}>
              <p className="text-sm text-secondary" style={{ lineHeight: 1.6 }}>
                {umkm.description}
              </p>
              <Card variant="bordered" className="stack" >
                <div className="row-between">
                  <span className="text-sm text-secondary">Kategori</span>
                  <span className="text-sm weight-semibold">{umkm.category}</span>
                </div>
                <div className="row-between">
                  <span className="text-sm text-secondary">Kisaran Harga</span>
                  <span className="text-sm weight-semibold text-primary">{umkm.priceRange}</span>
                </div>
                <div className="row-between">
                  <span className="text-sm text-secondary">Alamat</span>
                  <span className="text-sm weight-semibold" style={{ textAlign: 'right', maxWidth: 200 }}>
                    {umkm.address}
                  </span>
                </div>
                <div className="row-between">
                  <span className="text-sm text-secondary">Jam Operasional</span>
                  <span className="text-sm weight-semibold">{umkm.hours}</span>
                </div>
              </Card>
            </section>
          )}
        </div>
      </div>

      <div className="action-bar">
        <div className="action-bar__row">
          <Button
            variant="outline"
            size="lg"
            icon="chat"
            style={{ flex: 1 }}
            onClick={() => toast('Chat penjual akan tersedia setelah backend terhubung.')}
          >
            Chat Penjual
          </Button>
          <Button
            size="lg"
            icon="shopping_bag"
            style={{ flex: 1.35 }}
            onClick={() => {
              if (listProducts.length > 0) navigate(`/umkm/${umkmId}/produk/${listProducts[0].id}`);
              else navigate('/keranjang');
            }}
          >
            Pesan Sekarang
          </Button>
        </div>
      </div>
    </div>
  );
}
