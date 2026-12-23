import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { ImagePlaceholder, SectionHeader } from '../../../shared/components/Primitives';
import { QtyStepper } from '../../../shared/components/QtyStepper';
import { EmptyState } from '../../../shared/components/States';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../../../shared/utils/format';

/** Keranjang — mendukung alur "Tambah Keranjang" & "Beli Langsung". */
export default function CartPage() {
  const navigate = useNavigate();
  const { items, subtotal, updateQuantity, removeItem, itemCount } = useCart();

  const shipping = items.length > 0 ? 10000 : 0;
  const discount = subtotal >= 20000 ? 5000 : 0;

  return (
    <div className="page">
      <TopBar title="Keranjang" right={<span className="text-xs text-muted">{itemCount} item</span>} />

      <main className="page-content stack" style={{ gap: 14 }}>
        {items.length === 0 ? (
          <EmptyState
            icon="shopping_bag"
            title="Keranjang masih kosong"
            description="Yuk cari UMKM terdekat dan tambahkan produk favoritmu."
            actionLabel="Cari UMKM"
            onAction={() => navigate('/cari')}
          />
        ) : (
          <>
            {items.map((item) => {
              const unitPrice = item.basePrice + item.selectedOptions.reduce((d, o) => d + o.priceDelta, 0);
              return (
                <article className="cart-item" key={item.id}>
                  <ImagePlaceholder icon={item.imageIcon} accent={item.accent} size={72} radius={12} />
                  <div className="cart-item__body">
                    <div className="row-between" style={{ alignItems: 'flex-start' }}>
                      <div className="grow">
                        <p className="weight-bold text-md" style={{ lineHeight: 1.3 }}>
                          {item.name}
                        </p>
                        <p className="text-xs text-muted">{item.umkmName}</p>
                      </div>
                      <button
                        type="button"
                        className="cart-item__remove"
                        aria-label={`Hapus ${item.name}`}
                        onClick={() => removeItem(item.id)}
                      >
                        <Icon name="delete" size={16} />
                        Hapus
                      </button>
                    </div>
                    {item.selectedOptions.length > 0 && (
                      <p className="cart-item__options">
                        {item.selectedOptions.map((o) => o.label).join(' • ')}
                      </p>
                    )}
                    {item.notes && <p className="cart-item__options">Catatan: {item.notes}</p>}
                    <div className="cart-item__footer">
                      <span className="cart-item__price">{formatRupiah(unitPrice * item.quantity)}</span>
                      <QtyStepper
                        value={item.quantity}
                        onChange={(next) => updateQuantity(item.id, next)}
                        min={1}
                        label={`jumlah ${item.name}`}
                      />
                    </div>
                  </div>
                </article>
              );
            })}

            <section>
              <SectionHeader title="Ringkasan" />
              <div className="summary-panel" style={{ marginTop: 0 }}>
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>{formatRupiah(subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Estimasi Ongkir</span>
                  <span>{formatRupiah(shipping)}</span>
                </div>
                {discount > 0 && (
                  <div className="summary-row summary-row--discount">
                    <span>Diskon</span>
                    <span>-{formatRupiah(discount).replace('Rp ', 'Rp ')}</span>
                  </div>
                )}
                <div className="summary-row summary-row--total">
                  <span>Total</span>
                  <strong>{formatRupiah(subtotal + shipping - discount)}</strong>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {items.length > 0 && (
        <div className="action-bar">
          <Button size="lg" block icon="arrow_forward" iconRight="shopping_cart_checkout" onClick={() => navigate('/checkout')}>
            Lanjut ke Checkout
          </Button>
        </div>
      )}
    </div>
  );
}
