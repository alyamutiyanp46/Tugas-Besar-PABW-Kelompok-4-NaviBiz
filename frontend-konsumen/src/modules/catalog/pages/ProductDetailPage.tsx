import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { Textarea } from '../../../shared/components/Field';
import { ImagePlaceholder, Rating } from '../../../shared/components/Primitives';
import { QtyStepper } from '../../../shared/components/QtyStepper';
import { LoadingState, ErrorState } from '../../../shared/components/States';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useCart } from '../../cart/context/CartContext';
import { formatRupiah } from '../../../shared/utils/format';
import { useToast } from '../../../shared/context/ToastContext';
import { catalogService } from '../services/catalogService';
import type { Product, SelectedOption, Umkm } from '../../../shared/types/entities';

interface ProductDetailData {
  product: Product;
  umkm: Umkm;
}

/** Screen 7 — Detail Produk (Figma hal. 7 & 28/32). */
export default function ProductDetailPage() {
  const { umkmId = '', productId = '' } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { toast } = useToast();

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [favorite, setFavorite] = useState(false);

  const { data, loading, error, reload } = useAsync<ProductDetailData>(async () => {
    const [product, umkm] = await Promise.all([
      catalogService.getProduct(umkmId, productId),
      catalogService.getUmkm(umkmId),
    ]);
    return { product, umkm };
  }, [umkmId, productId]);

  // Default pilihan = nilai pertama tiap grup (hanya setelah data tersedia).
  const resolvedSelected = useMemo(() => {
    if (!data) return selected;
    const result: Record<string, string> = { ...selected };
    for (const group of data.product.optionGroups) {
      if (!result[group.id] && group.values.length > 0) result[group.id] = group.values[0].id;
    }
    return result;
  }, [data, selected]);

  const selectedOptions: SelectedOption[] = useMemo(() => {
    if (!data) return [];
    const list: SelectedOption[] = [];
    for (const group of data.product.optionGroups) {
      const valueId = resolvedSelected[group.id];
      const value = group.values.find((v) => v.id === valueId);
      if (value) {
        list.push({
          groupId: group.id,
          groupLabel: group.label,
          valueId: value.id,
          label: value.label,
          priceDelta: value.priceDelta,
        });
      }
    }
    return list;
  }, [data, resolvedSelected]);

  const unitPrice = data ? data.product.price + selectedOptions.reduce((sum, o) => sum + o.priceDelta, 0) : 0;
  const totalPrice = unitPrice * quantity;

  if (loading) {
    return (
      <div className="page product-page">
        <div className="page-content" style={{ paddingTop: 24 }}>
          <LoadingState label="Memuat detail produk" rows={3} />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="page product-page">
        <div className="page-content" style={{ paddingTop: 24 }}>
          <ErrorState message={error ?? 'Produk tidak ditemukan.'} onRetry={reload} />
          <Button variant="secondary" block onClick={() => navigate('/cari')}>
            Kembali ke Pencarian
          </Button>
        </div>
      </div>
    );
  }

  const { product, umkm } = data;

  const buildCartItem = () => ({
    productId: product.id,
    umkmId: umkm.id,
    umkmName: umkm.name,
    name: product.name,
    basePrice: product.price,
    quantity,
    selectedOptions,
    notes: notes.trim() || undefined,
    imageIcon: product.imageIcon,
    accent: product.accent,
  });

  const handleAddToCart = () => {
    addItem(buildCartItem());
    toast(`${product.name} (${quantity}x) ditambahkan ke keranjang.`, 'success');
  };

  const handleBuyNow = () => {
    addItem(buildCartItem());
    navigate('/checkout');
  };

  return (
    <div className="page product-page">
      <div className="product-hero" style={{ background: product.accent }}>
        <ImagePlaceholder icon={product.imageIcon} accent="transparent" size={140} radius={32} />
        <div className="product-hero__actions">
          <button type="button" className="icon-btn icon-btn--surface icon-btn--round" aria-label="Kembali" onClick={() => navigate(-1)}>
            <Icon name="arrow_back" size={22} />
          </button>
          <div className="row" style={{ gap: 8 }}>
            <button
              type="button"
              className="icon-btn icon-btn--surface icon-btn--round"
              aria-label={favorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              aria-pressed={favorite}
              onClick={() => {
                setFavorite((v) => !v);
                toast(favorite ? 'Dihapus dari favorit.' : 'Ditambahkan ke favorit.', 'success');
              }}
            >
              <Icon name="favorite" size={22} filled={favorite} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--surface icon-btn--round"
              aria-label="Bagikan produk"
              onClick={async () => {
                const shareData = { title: product.name, text: `${product.name} di ${umkm.name}`, url: window.location.href };
                try {
                  if (navigator.share) await navigator.share(shareData);
                  else {
                    await navigator.clipboard.writeText(window.location.href);
                    toast('Tautan produk disalin.', 'success');
                  }
                } catch {
                  // Pengguna membatalkan share sheet.
                }
              }}
            >
              <Icon name="share" size={22} />
            </button>
          </div>
        </div>
      </div>

      <div className="product-sheet">
        <div className="product-title-row">
          <h1 className="product-title">{product.name}</h1>
          <Rating value={product.rating} count={product.reviewCount} />
        </div>
        <p className="product-price">{formatRupiah(product.price)}</p>

        <h2 className="product-section-title">Deskripsi</h2>
        <p className="product-desc">{product.description}</p>

        {product.optionGroups.map((group) => (
          <div key={group.id}>
            <h2 className="product-section-title">{group.label}</h2>
            {group.label.toLowerCase() === 'ukuran' ? (
              <div className="option-grid" role="radiogroup" aria-label={group.label}>
                {group.values.map((value) => {
                  const isSelected = resolvedSelected[group.id] === value.id;
                  return (
                    <button
                      key={value.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`option-card${isSelected ? ' is-selected' : ''}`}
                      onClick={() => setSelected((prev) => ({ ...prev, [group.id]: value.id }))}
                    >
                      <span className="option-card__label">{value.label}</span>
                      <span className="option-card__delta">
                        {value.priceDelta > 0 ? `+${formatRupiah(value.priceDelta)}` : '+Rp 0'}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="option-chips" role="radiogroup" aria-label={group.label}>
                {group.values.map((value) => {
                  const isSelected = resolvedSelected[group.id] === value.id;
                  return (
                    <button
                      key={value.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`option-chip${isSelected ? ' is-selected' : ''}`}
                      onClick={() => setSelected((prev) => ({ ...prev, [group.id]: value.id }))}
                    >
                      {value.label}
                      {value.priceDelta > 0 ? ` (+${formatRupiah(value.priceDelta)})` : ''}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        <h2 className="product-section-title">Catatan untuk penjual</h2>
        <Textarea
          placeholder="Contoh: Tolong pisahkan gula arennya ya..."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          maxLength={200}
          showCounter
          aria-label="Catatan untuk penjual"
        />
      </div>

      <div className="action-bar">
        <div className="product-actions">
          <div className="product-actions__qty">
            <span className="text-md weight-semibold">Jumlah</span>
            <div className="row" style={{ gap: 10 }}>
              <span className="text-md weight-bold text-primary price-nowrap">{formatRupiah(totalPrice)}</span>
              <QtyStepper value={quantity} onChange={setQuantity} label="jumlah produk" />
            </div>
          </div>
          <div className="product-actions__buttons">
            <Button variant="outline" size="lg" onClick={handleAddToCart}>
              Tambah Keranjang
            </Button>
            <Button size="lg" onClick={handleBuyNow}>
              Beli Langsung
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
