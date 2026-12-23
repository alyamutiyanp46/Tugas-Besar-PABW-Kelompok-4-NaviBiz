import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { ImagePlaceholder } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { BottomNav } from '../../../shared/components/BottomNav';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useCart } from '../../cart/context/CartContext';
import { formatRupiah } from '../../../shared/utils/format';
import { useToast } from '../../../shared/context/ToastContext';
import { checkoutService } from '../services/checkoutService';
import { addressService } from '../../addresses/services/addressService';
import { paymentService } from '../../payments/services/paymentService';
import { orderService } from '../../orders/services/orderService';
import { getErrorMessage } from '../../../shared/services/api';
import type { Address, DeliveryMethod, PaymentMethod, PaymentMethodId } from '../../../shared/types/entities';

interface CheckoutData {
  addresses: Address[];
  paymentMethods: PaymentMethod[];
  deliveryMethods: DeliveryMethod[];
}

/** Screen 8 — Checkout (Figma hal. 8 & 22/37). */
export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();
  const { toast } = useToast();

  const [addressId, setAddressId] = useState<string | undefined>(undefined);
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('qris');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [addressOpen, setAddressOpen] = useState(false);

  const { data, loading, error, reload } = useAsync<CheckoutData>(async () => {
    const [addresses, paymentMethods, deliveryMethods] = await Promise.all([
      addressService.listAddresses(),
      paymentService.listPaymentMethods(),
      checkoutService.listDeliveryMethods(),
    ]);
    return { addresses, paymentMethods, deliveryMethods };
  }, []);

  const selectedAddress =
    data?.addresses.find((a) => a.id === addressId) ?? data?.addresses.find((a) => a.isPrimary) ?? data?.addresses[0];

  const shipping = deliveryMethod === 'delivery' ? 10000 : 0;
  const discount = subtotal >= 20000 ? 5000 : 0;
  const total = subtotal + shipping - discount;

  const handleConfirm = async () => {
    if (deliveryMethod === 'delivery' && !selectedAddress) {
      setSubmitError('Pilih alamat pengiriman terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const order = await orderService.createOrder({
        items,
        addressId: selectedAddress?.id,
        deliveryMethod,
        paymentMethod,
      });
      clearCart();
      toast(`Pesanan ${order.code} berhasil dibuat.`, 'success');
      navigate(`/pesanan/${order.id}/lacak`, { replace: true });
    } catch (err) {
      const message = getErrorMessage(err);
      setSubmitError(message);
      toast(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0 && !submitting) {
    return (
      <div className="page">
        <TopBar title="Checkout" />
        <div className="page-content">
          <EmptyState
            icon="shopping_cart"
            title="Keranjang masih kosong"
            description="Tambahkan produk dari UMKM terdekat sebelum checkout."
            actionLabel="Cari UMKM"
            onAction={() => navigate('/cari')}
          />
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="page">
      <TopBar title="Checkout" />

      <main className="page-content">
        {loading && <LoadingState label="Memuat data checkout" rows={3} />}

        {error && !loading && <ErrorState message={error} onRetry={reload} />}

        {data && !loading && !error && (
          <>
            <div className="checkout-section-title">
              <span>Alamat Pengiriman</span>
              <button type="button" className="checkout-link" onClick={() => navigate('/profil/alamat')}>
                Edit
              </button>
            </div>
            {selectedAddress ? (
              <button type="button" className="address-card" style={{ width: '100%', textAlign: 'left' }} onClick={() => setAddressOpen(true)}>
                <Icon name="location_on" size={22} className="text-primary" />
                <div className="grow">
                  <p className="address-card__title">
                    {selectedAddress.label} ({selectedAddress.recipient})
                  </p>
                  <p className="address-card__text">
                    {selectedAddress.street}, {selectedAddress.city}, {selectedAddress.province}{' '}
                    {selectedAddress.postalCode}
                  </p>
                </div>
                {data.addresses.length > 1 && <Icon name="expand_more" size={20} className="text-muted" />}
              </button>
            ) : (
              <div className="address-card">
                <Icon name="location_off" size={22} className="text-muted" />
                <div className="grow">
                  <p className="address-card__title">Belum ada alamat tersimpan</p>
                  <button type="button" className="checkout-link" onClick={() => navigate('/profil/alamat')}>
                    Tambah alamat
                  </button>
                </div>
              </div>
            )}

            <div className="checkout-section-title">Metode Pengiriman</div>
            <div className="delivery-grid" role="radiogroup" aria-label="Metode pengiriman">
              {data.deliveryMethods.map((method) => {
                const selected = deliveryMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`delivery-card${selected ? ' is-selected' : ''}`}
                    onClick={() => setDeliveryMethod(method.id)}
                  >
                    <Icon name={method.icon} size={22} />
                    <span>{method.label}</span>
                    <span className="delivery-card__sub">
                      {method.fee > 0 ? `+${formatRupiah(method.fee)}` : 'Gratis'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="checkout-section-title">Ringkasan Pesanan</div>
            <div className="stack" style={{ gap: 10 }}>
              {items.map((item) => {
                const unitPrice = item.basePrice + item.selectedOptions.reduce((d, o) => d + o.priceDelta, 0);
                return (
                  <div className="order-summary-item" key={item.id}>
                    <ImagePlaceholder icon={item.imageIcon} accent={item.accent} size={64} radius={12} />
                    <div className="grow">
                      <p className="weight-bold text-md" style={{ lineHeight: 1.3 }}>
                        {item.name}
                      </p>
                      <p className="text-xs text-secondary">
                        {item.umkmName} • {item.quantity} Item
                      </p>
                      {item.selectedOptions.length > 0 && (
                        <p className="text-xs text-muted">
                          {item.selectedOptions.map((o) => o.label).join(' • ')}
                        </p>
                      )}
                      <p className="text-sm weight-bold text-primary" style={{ marginTop: 2 }}>
                        {formatRupiah(unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="checkout-section-title">Metode Pembayaran</div>
            <div className="payment-list" role="radiogroup" aria-label="Metode pembayaran">
              {data.paymentMethods.map((method) => {
                const selected = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`payment-row${selected ? ' is-selected' : ''}`}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <span className="payment-row__icon">
                      <Icon name={method.icon} size={20} />
                    </span>
                    <span className="grow">
                      <span className="payment-row__label" style={{ display: 'block' }}>
                        {method.label}
                      </span>
                      <span className="payment-row__desc" style={{ display: 'block' }}>
                        {method.description}
                      </span>
                    </span>
                    <span className={`radio-dot${selected ? ' is-checked' : ''}`} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="summary-panel">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Ongkir</span>
                <span>{formatRupiah(shipping)}</span>
              </div>
              <div className={`summary-row${discount > 0 ? ' summary-row--discount' : ''}`}>
                <span>Diskon</span>
                <span>{discount > 0 ? `-${formatRupiah(discount)}` : formatRupiah(0)}</span>
              </div>
              <div className="summary-row summary-row--total">
                <span>Total Pembayaran</span>
                <strong>{formatRupiah(total)}</strong>
              </div>
            </div>

            {submitError && (
              <p className="field-error" role="alert" style={{ marginTop: 12 }}>
                <Icon name="error" size={14} />
                {submitError}
              </p>
            )}
          </>
        )}
      </main>

      <div className="action-bar action-bar--in-flow">
        <Button
          size="lg"
          block
          icon="lock"
          loading={submitting}
          disabled={loading || Boolean(error)}
          onClick={handleConfirm}
        >
          Konfirmasi Pesanan
        </Button>
        <p className="secure-note">
          <Icon name="verified_user" size={16} />
          Pembayaran aman &amp; terenkripsi
        </p>
      </div>

      <BottomNav />

      <BottomSheet open={addressOpen} onClose={() => setAddressOpen(false)} title="Pilih Alamat Pengiriman">
        <div className="stack" style={{ gap: 8 }}>
          {(data?.addresses ?? []).map((address) => (
            <button
              key={address.id}
              type="button"
              className="payment-row"
              style={{ borderRadius: 12, border: '1px solid var(--color-border-light)' }}
              onClick={() => {
                setAddressId(address.id);
                setAddressOpen(false);
              }}
            >
              <span className="grow" style={{ textAlign: 'left' }}>
                <span className="weight-semibold" style={{ display: 'block' }}>
                  {address.label} ({address.recipient})
                </span>
                <span className="text-xs text-secondary" style={{ display: 'block' }}>
                  {address.street}, {address.city}
                </span>
              </span>
              <span className={`radio-dot${selectedAddress?.id === address.id ? ' is-checked' : ''}`} aria-hidden="true" />
            </button>
          ))}
          <Button variant="outline" block icon="add" onClick={() => navigate('/profil/alamat')}>
            Kelola Alamat
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
