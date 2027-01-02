import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { PageHeader } from '../../../shared/components/AppHeader';
import { ImagePlaceholder, Badge, Tabs } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { BottomNav } from '../../../shared/components/BottomNav';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Textarea } from '../../../shared/components/Field';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useToast } from '../../../shared/context/ToastContext';
import { formatRupiah } from '../../../shared/utils/format';
import { getErrorMessage } from '../../../shared/services/api';
import { catalogService } from '../../catalog/services/catalogService';
import { orderService } from '../services/orderService';
const ORDER_TABS = [
    { id: 'aktif', label: 'Aktif' },
    { id: 'selesai', label: 'Selesai' },
    { id: 'dibatalkan', label: 'Dibatalkan' },
];
function statusTone(status) {
    if (status === 'diproses' || status === 'dikirim')
        return 'cyan';
    if (status === 'selesai')
        return 'gray';
    return 'error';
}
/** Screen 9 — Pesanan Saya (Figma hal. 9, 21, 26, 31, 39). */
export default function OrdersPage() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [tab, setTab] = useState('aktif');
    const [reviewOrder, setReviewOrder] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewBody, setReviewBody] = useState('');
    const [reviewSaving, setReviewSaving] = useState(false);
    const [reviewError, setReviewError] = useState(null);
    const { data, loading, error, reload } = useAsync(async () => {
        const [active, history] = await Promise.all([
            orderService.listOrders({ status: 'aktif', pageSize: 10 }),
            orderService.listOrders({ status: 'selesai', pageSize: 10 }),
        ]);
        return { active, history };
    }, []);
    const cancelledQuery = useAsync(() => orderService.listOrders({ status: 'dibatalkan', pageSize: 10 }), [], { enabled: tab === 'dibatalkan' });
    const activeOrders = data?.active.items ?? [];
    const completedOrders = data?.history.items ?? [];
    const openReview = (order) => {
        setReviewOrder(order);
        setReviewRating(5);
        setReviewBody('');
        setReviewError(null);
    };
    const submitReview = async () => {
        if (!reviewOrder)
            return;
        const umkmId = reviewOrder.items[0]?.umkmId;
        if (!umkmId) {
            setReviewError('Data UMKM untuk pesanan ini belum tersedia. Muat ulang halaman lalu coba lagi.');
            return;
        }
        if (reviewBody.trim().length < 3) {
            setReviewError('Tulis ulasan minimal 3 karakter.');
            return;
        }
        setReviewSaving(true);
        setReviewError(null);
        try {
            await catalogService.createReview(umkmId, { rating: reviewRating, body: reviewBody.trim() });
            toast('Ulasan berhasil dikirim. Terima kasih!', 'success');
            setReviewOrder(null);
        }
        catch (err) {
            setReviewError(getErrorMessage(err));
        }
        finally {
            setReviewSaving(false);
        }
    };
    const chatSeller = (order) => {
        const umkmId = order.items[0]?.umkmId;
        if (!umkmId) {
            toast('Chat penjual belum tersedia untuk pesanan ini.', 'error');
            return;
        }
        navigate(`/chat/${umkmId}`);
    };
    const renderHistoryCard = (order) => (<article className="order-history-card" key={order.id}>
      <div className="order-head">
        <ImagePlaceholder icon={order.items[0]?.imageIcon ?? 'receipt_long'} accent="var(--color-border-subtle)" size={48} radius={12}/>
        <div className="grow">
          <p className="order-head__title" style={{ fontSize: 'var(--text-md)' }}>
            {order.items[0]?.name}
          </p>
          <p className="order-head__code">
            {new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} •{' '}
            {order.items[0]?.umkmName}
          </p>
        </div>
        <Badge tone={statusTone(order.status)}>{order.statusLabel}</Badge>
      </div>
      <div className="order-history-card__total">
        <span className="text-secondary">Total</span>
        <strong>{formatRupiah(order.total)}</strong>
      </div>
      {order.status === 'dibatalkan' && order.cancelReason && (
        <p className="text-xs text-secondary" style={{ margin: '8px 0 0' }}>
          Alasan: {order.cancelReason}
        </p>
      )}
      {order.status === 'selesai' && (<div className="order-history-card__actions">
          <Button variant="outline" size="sm" onClick={() => openReview(order)}>
            Beri Ulasan
          </Button>
          <Button variant="teal" size="sm" icon="replay" onClick={() => navigate('/cari')}>
            Pesan Ulang
          </Button>
        </div>)}
    </article>);
    return (<div className="page">
      <PageHeader title="Pesanan Saya" right={<div className="orders-header-actions">
            <button type="button" className="icon-btn" aria-label="Cari pesanan" onClick={() => navigate('/cari')}>
              <Icon name="search" size={22}/>
            </button>
            <button type="button" className="icon-btn" aria-label="Notifikasi" onClick={() => navigate('/notifikasi')}>
              <Icon name="notifications" size={22}/>
            </button>
          </div>}/>

      <main className="page-content">
        <Tabs items={ORDER_TABS} active={tab} onChange={setTab} ariaLabel="Status pesanan"/>

        {tab === 'aktif' && (<>
            {loading && <div style={{ marginTop: 16 }}><LoadingState label="Memuat pesanan" rows={2}/></div>}
            {error && !loading && <ErrorState message={error} onRetry={reload}/>}
            {!loading && !error && data && (<>
                <div className="row-between" style={{ margin: '20px 0 12px' }}>
                  <h2 className="section-header__title section-header__title--lg">Sedang Berjalan</h2>
                  <Badge tone="blue">{activeOrders.length} PESANAN</Badge>
                </div>

                {activeOrders.length === 0 ? (<EmptyState icon="receipt_long" title="Tidak ada pesanan aktif" description="Pesanan yang sedang diproses atau dikirim akan muncul di sini." actionLabel="Cari UMKM" onAction={() => navigate('/cari')}/>) : (activeOrders.map((order) => (<article className="order-card" key={order.id}>
                      <div className="order-head">
                        <ImagePlaceholder icon={order.items[0]?.imageIcon ?? 'receipt_long'} accent="var(--color-border-subtle)" size={48} radius={12}/>
                        <div className="grow">
                          <p className="order-head__title">{order.items[0]?.name}</p>
                          <p className="order-head__code">{order.code}</p>
                        </div>
                        <Badge tone={statusTone(order.status)}>{order.statusLabel}</Badge>
                      </div>

                      <div className="eta-panel">
                        <div className="eta-panel__head">
                          <Icon name="schedule" size={20} className="text-primary"/>
                          <div>
                            <p className="eta-panel__label">Estimasi Tiba</p>
                            <p className="eta-panel__value">{order.etaText ?? 'Sedang dihitung'}</p>
                          </div>
                        </div>
                        <div className="order-steps">
                          {order.timeline.slice(0, 2).map((step) => (<div className="order-step" key={step.title}>
                              <span className={`order-step__dot${step.state === 'done'
                            ? ' order-step__dot--done'
                            : step.state === 'active'
                                ? ' order-step__dot--active'
                                : ''}`}>
                                {step.state === 'done' && <Icon name="check" size={12}/>}
                                {step.state === 'active' && <Icon name="sync" size={12}/>}
                              </span>
                              <span className="order-step__text">{step.title}</span>
                            </div>))}
                        </div>
                      </div>

                      <div className="order-total-row">
                        <span>Total Pembayaran</span>
                        <strong>{formatRupiah(order.total)}</strong>
                      </div>

                      <div className="order-actions">
                        <Button variant="outline" size="md" icon="chat" onClick={() => chatSeller(order)}>
                          Chat Penjual
                        </Button>
                        <Button size="md" icon="near_me" onClick={() => navigate(`/pesanan/${order.id}/lacak`)}>
                          Lacak Pesanan
                        </Button>
                      </div>
                    </article>)))}

                <h2 className="section-header__title section-header__title--lg" style={{ margin: '24px 0 12px' }}>
                  Riwayat Terakhir
                </h2>
                {completedOrders.length === 0 ? (<p className="empty-inline">Belum ada riwayat pesanan.</p>) : (completedOrders.slice(0, 2).map(renderHistoryCard))}
              </>)}
          </>)}

        {tab === 'selesai' && (<>
            {loading && <div style={{ marginTop: 16 }}><LoadingState label="Memuat riwayat" rows={2}/></div>}
            {error && !loading && <ErrorState message={error} onRetry={reload}/>}
            {!loading && !error && (<div style={{ marginTop: 16 }}>
                {completedOrders.length === 0 ? (<EmptyState icon="history" title="Belum ada pesanan selesai"/>) : (completedOrders.map(renderHistoryCard))}
              </div>)}
          </>)}

        {tab === 'dibatalkan' && (<>
            {cancelledQuery.loading && <div style={{ marginTop: 16 }}><LoadingState label="Memuat pesanan dibatalkan" rows={2}/></div>}
            {cancelledQuery.error && !cancelledQuery.loading && (<ErrorState message={cancelledQuery.error} onRetry={cancelledQuery.reload}/>)}
            {!cancelledQuery.loading && !cancelledQuery.error && (<div style={{ marginTop: 16 }}>
                {(cancelledQuery.data?.items.length ?? 0) === 0 ? (<EmptyState icon="cancel" title="Tidak ada pesanan dibatalkan"/>) : (cancelledQuery.data.items.map(renderHistoryCard))}
              </div>)}
          </>)}
      </main>

      <BottomSheet open={Boolean(reviewOrder)} onClose={() => setReviewOrder(null)} title="Beri Ulasan">
        <div className="stack" style={{ gap: 14 }}>
          <p className="text-sm text-secondary" style={{ lineHeight: 1.5 }}>
            {reviewOrder?.items[0]?.name} • {reviewOrder?.items[0]?.umkmName}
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
            Kirim Ulasan
          </Button>
        </div>
      </BottomSheet>

      <BottomNav />
    </div>);
}
