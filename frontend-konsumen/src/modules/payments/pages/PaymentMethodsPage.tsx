import { useState } from 'react';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useToast } from '../../../shared/context/ToastContext';
import { paymentService } from '../services/paymentService';
import type { PaymentMethodId } from '../../../shared/types/entities';

/** Sub-halaman profil — Metode Pembayaran. */
export default function PaymentMethodsPage() {
  const { toast } = useToast();
  const [selected, setSelected] = useState<PaymentMethodId>('qris');
  const { data, loading, error, reload } = useAsync(() => paymentService.listPaymentMethods(), []);

  return (
    <div className="page">
      <TopBar title="Metode Pembayaran" />

      <main className="page-content">
        <p className="text-sm text-secondary" style={{ marginBottom: 12, lineHeight: 1.6 }}>
          Pilih metode pembayaran utama yang akan dipakai otomatis saat checkout.
        </p>

        {loading && <LoadingState label="Memuat metode pembayaran" rows={2} />}
        {error && !loading && <ErrorState message={error} onRetry={reload} />}

        {!loading && !error && data && data.length === 0 && (
          <EmptyState
            icon="credit_card_off"
            title="Belum ada metode pembayaran"
            description="Metode pembayaran akan tersedia setelah backend terhubung."
          />
        )}

        {!loading && !error && data && data.length > 0 && (
          <>
            <div className="payment-list" role="radiogroup" aria-label="Metode pembayaran utama">
              {data.map((method) => {
                const isSelected = selected === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`payment-row${isSelected ? ' is-selected' : ''}`}
                    onClick={() => setSelected(method.id)}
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
                    <span className={`radio-dot${isSelected ? ' is-checked' : ''}`} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 18 }}>
              <Button
                size="lg"
                block
                icon="save"
                onClick={() => {
                  try {
                    window.localStorage.setItem('navibiz.defaultPayment', selected);
                  } catch {
                    // localStorage bisa diblokir; abaikan.
                  }
                  toast('Metode pembayaran utama disimpan.', 'success');
                }}
              >
                Simpan Metode
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
