import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { Badge, ImagePlaceholder, Avatar } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState } from '../../../shared/components/States';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { BottomNav } from '../../../shared/components/BottomNav';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useToast } from '../../../shared/context/ToastContext';
import { formatRupiah } from '../../../shared/utils/format';
import { openWhatsApp } from '../../../shared/utils/whatsapp';
import { orderService } from '../services/orderService';
import { getErrorMessage } from '../../../shared/services/api';
/** Screen 10 — Tracking Pesanan (Figma hal. 10, 21, 39). */
export default function TrackingPage() {
    const { orderId = '' } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [cancelOpen, setCancelOpen] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const { data: order, loading, error, reload, setData } = useAsync(() => orderService.getOrder(orderId), [orderId]);
    const handleCancel = async () => {
        setCancelling(true);
        try {
            const updated = await orderService.cancelOrder(orderId);
            setData(updated);
            setCancelOpen(false);
            toast('Pesanan berhasil dibatalkan.', 'success');
        }
        catch (err) {
            toast(getErrorMessage(err), 'error');
        }
        finally {
            setCancelling(false);
        }
    };
    if (loading) {
        return (<div className="page">
        <TopBar title="Tracking Pesanan"/>
        <div className="page-content">
          <LoadingState label="Memuat tracking pesanan" rows={3}/>
        </div>
      </div>);
    }
    if (error || !order) {
        return (<div className="page">
        <TopBar title="Tracking Pesanan"/>
        <div className="page-content">
          <ErrorState message={error ?? 'Pesanan tidak ditemukan.'} onRetry={reload}/>
          <Button variant="secondary" block onClick={() => navigate('/pesanan')}>
            Kembali ke Pesanan
          </Button>
        </div>
      </div>);
    }
    const canCancel = order.status === 'diproses';
    return (<div className="page">
      <TopBar title="Tracking Pesanan"/>

      <main className="page-content stack" style={{ gap: 0 }}>
        {order.status === 'dibatalkan' ? (
          <div className="tracking-card" role="alert">
            <h2 className="section-header__title">Pesanan Dibatalkan</h2>
            <p className="text-sm text-secondary" style={{ marginTop: 8, lineHeight: 1.5 }}>
              {order.cancelReason ? `Alasan: ${order.cancelReason}` : 'Pesanan ini telah dibatalkan.'}
            </p>
          </div>
        ) : (
          <div className="eta-banner">
            <span className="eta-banner__icon">
              <Icon name="schedule" size={22}/>
            </span>
            <div className="grow">
              <p className="eta-banner__label">Estimasi Kedatangan</p>
              <p className="eta-banner__value">{order.etaText ?? 'Sedang dihitung'}</p>
            </div>
            <Badge tone="cyan" rounded>
              LIVE
            </Badge>
          </div>
        )}

        {order.courier && (<div className="courier-card">
            <Avatar name={order.courier.name} size="md"/>
            <div className="grow">
              <p className="courier-card__name">{order.courier.name}</p>
              <p className="courier-card__meta">
                {order.courier.plate} | {order.courier.vehicle}
              </p>
              <p className="text-xs text-teal weight-semibold" style={{ marginTop: 2 }}>
                {order.courier.rating.toFixed(1)} • {order.courier.deliveries}+ Antaran
              </p>
            </div>
            <button type="button" className="icon-btn icon-btn--primary icon-btn--sm" style={{ width: 44, height: 44, borderRadius: 12 }} aria-label="Hubungi kurir" onClick={() => {
                const opened = openWhatsApp(order.courier?.phone, `Halo ${order.courier?.name ?? 'kurir'}, saya menunggu pesanan ${order.code}.`);
                if (!opened)
                    toast('Nomor kurir belum tersedia.', 'error');
            }}>
              <Icon name="call" size={20}/>
            </button>
          </div>)}

        <section className="tracking-card">
          <h2 className="section-header__title">Status Pengiriman</h2>
          <div className="tracking-list">
            {order.timeline.map((step) => (<div className={`tracking-step tracking-step--${step.state}`} key={step.title}>
                <span className={`tracking-dot${step.state === 'done' ? ' tracking-dot--done' : step.state === 'active' ? ' tracking-dot--active' : ''}`}>
                  {step.state === 'done' && <Icon name="check" size={14}/>}
                </span>
                <div>
                  <p className="tracking-step__title">{step.title}</p>
                  <p className="tracking-step__desc">
                    {step.time ? `${step.time} - ${step.description}` : step.description}
                  </p>
                </div>
              </div>))}
          </div>
        </section>

        <section className="tracking-card">
          <div className="row-between">
            <div>
              <p className="text-xs text-secondary">{order.invoiceNo ?? order.code}</p>
              <h2 className="section-header__title">Detail Pesanan</h2>
            </div>
            <button type="button" className="section-header__link" onClick={() => navigate('/cari')}>
              Lihat Menu
            </button>
          </div>

          <div className="stack" style={{ gap: 10, marginTop: 14 }}>
            {order.items.map((item) => (<div className="row" key={`${item.productId}-${item.name}`} style={{ alignItems: 'flex-start' }}>
                <ImagePlaceholder icon={item.imageIcon} accent="var(--color-surface-variant)" size={56} radius={12}/>
                <div className="grow">
                  <p className="weight-bold text-md" style={{ lineHeight: 1.3 }}>
                    {item.name}
                  </p>
                  <p className="text-xs text-secondary">
                    {item.umkmName} • {item.quantity} Item
                  </p>
                  <p className="text-sm weight-bold text-primary" style={{ marginTop: 2 }}>
                    {formatRupiah(item.unitPrice * item.quantity)}
                  </p>
                </div>
              </div>))}
          </div>

          <div className="order-total-row">
            <span>Total Pembayaran</span>
            <strong>{formatRupiah(order.total)}</strong>
          </div>

          {canCancel && (<div className="order-actions">
              <Button variant="secondary" icon="receipt_long" onClick={() => toast(`Pesanan ${order.code} sedang diproses.`)}>
                Detail Pesanan
              </Button>
              <Button variant="danger" icon="cancel" onClick={() => setCancelOpen(true)}>
                Batalkan Pesanan
              </Button>
            </div>)}
        </section>
      </main>

      <BottomNav />

      <BottomSheet open={cancelOpen} onClose={() => setCancelOpen(false)} title="Batalkan Pesanan?">
        <div className="stack" style={{ gap: 14 }}>
          <p className="text-sm text-secondary" style={{ lineHeight: 1.6 }}>
            Pesanan <strong>{order.code}</strong> akan dibatalkan dan tidak dapat dilacak lagi. Tindakan ini tidak
            dapat diurungkan.
          </p>
          <div className="row" style={{ gap: 10 }}>
            <Button variant="secondary" block onClick={() => setCancelOpen(false)} disabled={cancelling}>
              Kembali
            </Button>
            <Button variant="danger" block loading={cancelling} onClick={handleCancel}>
              Ya, Batalkan
            </Button>
          </div>
        </div>
      </BottomSheet>
    </div>);
}
