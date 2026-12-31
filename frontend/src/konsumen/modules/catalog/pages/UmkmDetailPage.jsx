import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { Rating, ImagePlaceholder, SectionHeader, Badge, Avatar, Card, Tabs } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Textarea } from '../../../shared/components/Field';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useAuth } from '../../auth/context/AuthContext';
import { useCart } from '../../cart/context/CartContext';
import { formatRupiah } from '../../../shared/utils/format';
import { useToast } from '../../../shared/context/ToastContext';
import { catalogService } from '../services/catalogService';
import { favoriteService } from '../../favorites/services/favoriteService';
import { getErrorMessage } from '../../../shared/services/api';
const TABS = [
    { id: 'produk', label: 'Produk' },
    { id: 'ulasan', label: 'Ulasan' },
    { id: 'info', label: 'Info' },
];
/** Screen 6 — Detail UMKM (Figma hal. 6 & 25/34). */
export default function UmkmDetailPage() {
    const { umkmId = '' } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { addItem, itemCount } = useCart();
    const { toast } = useToast();
    const [tab, setTab] = useState('produk');
    const [favoriteBusy, setFavoriteBusy] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [editingReview, setEditingReview] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewBody, setReviewBody] = useState('');
    const [reviewSaving, setReviewSaving] = useState(false);
    const [reviewError, setReviewError] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteBusy, setDeleteBusy] = useState(false);
    const { data, loading, error, reload, setData } = useAsync(async () => {
        const [umkm, productsPage, reviews] = await Promise.all([
            catalogService.getUmkm(umkmId),
            catalogService.listProducts(umkmId, { pageSize: 20 }),
            catalogService.listUmkmReviews(umkmId),
        ]);
        return { umkm, products: productsPage.items, reviews };
    }, [umkmId]);
    const toggleFavorite = async () => {
        if (!data || favoriteBusy)
            return;
        setFavoriteBusy(true);
        try {
            const isFavorite = await favoriteService.toggleFavorite(data.umkm.id);
            setData((prev) => (prev ? { ...prev, umkm: { ...prev.umkm, isFavorite } } : prev));
            toast(isFavorite ? 'Ditambahkan ke UMKM favorit.' : 'Dihapus dari UMKM favorit.', 'success');
        }
        catch (err) {
            toast(getErrorMessage(err), 'error');
        }
        finally {
            setFavoriteBusy(false);
        }
    };
    const openCreateReview = () => {
        setEditingReview(null);
        setReviewRating(5);
        setReviewBody('');
        setReviewError(null);
        setReviewOpen(true);
    };
    const openEditReview = (review) => {
        setEditingReview(review);
        setReviewRating(review.rating);
        setReviewBody(review.body);
        setReviewError(null);
        setReviewOpen(true);
    };
    const closeReviewSheet = () => {
        if (reviewSaving)
            return;
        setReviewOpen(false);
        setEditingReview(null);
    };
    const submitReview = async () => {
        const body = reviewBody.trim();
        if (body.length < 3) {
            setReviewError('Tulis ulasan minimal 3 karakter.');
            return;
        }
        setReviewSaving(true);
        setReviewError(null);
        try {
            if (editingReview) {
                await catalogService.updateUmkmReview(editingReview.id, { rating: reviewRating, body });
                toast('Ulasan berhasil diperbarui.', 'success');
            }
            else {
                await catalogService.createUmkmReview(umkmId, { rating: reviewRating, body });
                toast('Ulasan berhasil dikirim. Terima kasih!', 'success');
            }
            setReviewOpen(false);
            setEditingReview(null);
            setTab('ulasan');
            reload();
        }
        catch (err) {
            setReviewError(getErrorMessage(err));
        }
        finally {
            setReviewSaving(false);
        }
    };
    const confirmDeleteReview = async () => {
        if (!deleteTarget)
            return;
        setDeleteBusy(true);
        try {
            await catalogService.deleteUmkmReview(deleteTarget.id);
            toast('Ulasan berhasil dihapus.', 'success');
            setDeleteTarget(null);
            reload();
        }
        catch (err) {
            toast(getErrorMessage(err), 'error');
        }
        finally {
            setDeleteBusy(false);
        }
    };
    const quickAdd = (product) => {
        if (!data)
            return;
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
        return (<div className="page">
        <div className="page-content" style={{ paddingTop: 24 }}>
          <LoadingState label="Memuat detail UMKM" rows={3}/>
        </div>
      </div>);
    }
    if (error || !data) {
        return (<div className="page">
        <div className="page-content" style={{ paddingTop: 24 }}>
          <ErrorState message={error ?? 'UMKM tidak ditemukan.'} onRetry={reload}/>
          <Button variant="secondary" block onClick={() => navigate('/cari')}>
            Kembali ke Pencarian
          </Button>
        </div>
      </div>);
    }
    const { umkm, products, reviews } = data;
    const featured = products.filter((p) => p.featured);
    const listProducts = featured.length > 0 ? featured : products;
    return (<div className="page">
      <div className="umkm-hero" style={{ background: `linear-gradient(160deg, ${umkm.accent}, #ffffff 140%)` }}>
        <ImagePlaceholder icon={umkm.imageIcon} accent="transparent" size={120} radius={28}/>
        <div className="umkm-hero__actions">
          <button type="button" className="icon-btn icon-btn--surface icon-btn--round" aria-label="Kembali" onClick={() => navigate(-1)}>
            <Icon name="arrow_back" size={22}/>
          </button>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="icon-btn icon-btn--surface icon-btn--round" aria-label="Buka keranjang" onClick={() => navigate('/keranjang')} style={{ position: 'relative' }}>
              <Icon name="shopping_bag" size={22}/>
              {itemCount > 0 && (<span className="badge badge--cyan badge--rounded" style={{ position: 'absolute', top: -4, right: -4, padding: '1px 5px', fontSize: 10 }}>
                  {itemCount}
                </span>)}
            </button>
            <button type="button" className="icon-btn icon-btn--surface icon-btn--round" aria-label={umkm.isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'} aria-pressed={Boolean(umkm.isFavorite)} onClick={toggleFavorite} disabled={favoriteBusy}>
              <Icon name="bookmark" size={22} filled={Boolean(umkm.isFavorite)}/>
            </button>
          </div>
        </div>
      </div>

      <div className="umkm-sheet">
        <div className="umkm-title-row">
          <h1 className="umkm-title">{umkm.name}</h1>
          <Badge tone="cyan" rounded>
            <Icon name="star" size={14} filled/>
            {umkm.rating.toFixed(1)}
          </Badge>
        </div>

        <div className="umkm-status-row">
          <span className="row" style={{ gap: 4 }}>
            <Icon name="near_me" size={16}/>
            {umkm.distanceKm.toLocaleString('id-ID')} km
          </span>
          <span className={`umkm-status${umkm.openNow ? '' : ' umkm-status--closed'}`}>
            <Icon name="schedule" size={16}/>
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
          <Tabs items={TABS} active={tab} onChange={setTab} ariaLabel="Informasi UMKM"/>
        </div>

        <div className="umkm-tab-panel">
          {tab === 'produk' && (<section>
              <SectionHeader title="Produk Unggulan" large/>
              {listProducts.length === 0 ? (<EmptyState icon="inventory_2" title="Belum ada produk" description="UMKM ini belum menambahkan produk."/>) : (listProducts.map((product) => (<div key={product.id} className="product-row" role="button" tabIndex={0} onClick={() => navigate(`/umkm/${umkmId}/produk/${product.id}`)} onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        navigate(`/umkm/${umkmId}/produk/${product.id}`);
                    }
                }}>
                    <ImagePlaceholder icon={product.imageIcon} accent={product.accent} size={96} radius={12}/>
                    <div className="product-row__body">
                      <span className="product-row__name">{product.name}</span>
                      <span className="product-row__desc clamp-2">{product.description}</span>
                      <span className="product-row__price">{formatRupiah(product.price)}</span>
                    </div>
                    <button type="button" className="product-add-btn" aria-label={`Tambah ${product.name} ke keranjang`} onClick={(event) => {
                    event.stopPropagation();
                    quickAdd(product);
                }}>
                      <Icon name="add" size={20}/>
                    </button>
                  </div>)))}
            </section>)}

          {tab === 'ulasan' && (<section>
              <SectionHeader title={`Ulasan (${reviews.length})`}/>
              {reviews.length === 0 ? (<EmptyState icon="rate_review" title="Belum ada ulasan" description="Jadilah yang pertama memberi ulasan."/>) : (reviews.map((review) => (<article className="review-card" key={review.id}>
                    <div className="row">
                      <Avatar name={review.authorName} color={review.authorColor} size="md"/>
                      <div className="grow">
                        <p className="weight-semibold">{review.authorName}</p>
                        <p className="text-xs text-muted">{review.timeAgo}</p>
                      </div>
                      <Rating value={review.rating}/>
                    </div>
                    <p className="review-card__body">{review.body}</p>
                    {user && review.userId === user.id && (<div className="review-card__actions">
                        <button type="button" className="review-card__action" onClick={() => openEditReview(review)}>
                          <Icon name="edit" size={14}/>
                          Edit
                        </button>
                        <button type="button" className="review-card__action review-card__action--danger" onClick={() => setDeleteTarget(review)}>
                          <Icon name="delete" size={14}/>
                          Hapus
                        </button>
                      </div>)}
                  </article>)))}
            </section>)}

          {tab === 'info' && (<section className="stack" style={{ gap: 12 }}>
              <p className="text-sm text-secondary" style={{ lineHeight: 1.6 }}>
                {umkm.description}
              </p>
              <Card variant="bordered" className="stack">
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
            </section>)}
        </div>
      </div>

      <div className="action-bar">
        <div className="action-bar__row">
          {tab === 'ulasan' ? (<Button variant="outline" size="lg" icon="rate_review" style={{ flex: 1 }} onClick={openCreateReview}>
              Berikan Ulasan
            </Button>) : (<Button variant="outline" size="lg" icon="chat" style={{ flex: 1 }} onClick={() => navigate(`/chat/${umkmId}`)}>
              Chat Penjual
            </Button>)}
          <Button size="lg" icon="shopping_bag" style={{ flex: 1.35 }} onClick={() => {
            if (listProducts.length > 0)
                navigate(`/umkm/${umkmId}/produk/${listProducts[0].id}`);
            else
                navigate('/keranjang');
        }}>
            Pesan Sekarang
          </Button>
        </div>
      </div>

      <BottomSheet open={reviewOpen} onClose={closeReviewSheet} title={editingReview ? 'Edit Ulasan' : 'Beri Ulasan'}>
        <div className="stack" style={{ gap: 14 }}>
          <p className="text-sm text-secondary" style={{ lineHeight: 1.5 }}>
            {editingReview ? 'Perbarui ulasanmu untuk ' : 'Bagikan pengalamanmu di '}
            <strong>{umkm.name}</strong>
          </p>
          <div className="row" role="radiogroup" aria-label="Rating" style={{ gap: 6 }}>
            {[1, 2, 3, 4, 5].map((value) => (<button key={value} type="button" role="radio" aria-checked={reviewRating === value} aria-label={`${value} bintang`} className="icon-btn" onClick={() => setReviewRating(value)}>
                <span style={{ color: value <= reviewRating ? '#f59e0b' : '#cbd5e1', display: 'inline-flex' }}>
                  <Icon name="star" size={28} filled={value <= reviewRating}/>
                </span>
              </button>))}
          </div>
          <Textarea label="Ulasan" value={reviewBody} onChange={(event) => {
            setReviewBody(event.target.value);
            setReviewError(null);
        }} maxLength={300} showCounter placeholder="Bagikan pengalamanmu berbelanja di UMKM ini..." error={reviewError ?? undefined}/>
          <Button block size="lg" loading={reviewSaving} onClick={submitReview}>
            {editingReview ? 'Simpan Perubahan' : 'Kirim Ulasan'}
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet open={Boolean(deleteTarget)} onClose={() => {
            if (!deleteBusy)
                setDeleteTarget(null);
        }} title="Hapus Ulasan">
        <div className="stack" style={{ gap: 14 }}>
          <p className="text-sm text-secondary" style={{ lineHeight: 1.5 }}>
            Yakin ingin menghapus ulasan ini? Tindakan ini tidak dapat dibatalkan.
          </p>
          <div className="row" style={{ gap: 10 }}>
            <Button variant="secondary" block onClick={() => setDeleteTarget(null)} disabled={deleteBusy}>
              Batal
            </Button>
            <Button variant="danger" block loading={deleteBusy} onClick={confirmDeleteReview}>
              Hapus
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>);
}
