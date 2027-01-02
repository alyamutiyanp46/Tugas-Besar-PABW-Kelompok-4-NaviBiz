import type {
  ItemKeranjangResponse,
  LaporanMasalahResponse,
  OrderItem,
  PembayaranResponse,
  PengirimanResponse,
  PesananResponse,
} from '../common/types.js';
import type { DetailPesanan } from './entities/detail-pesanan.entity.js';
import type { ItemKeranjang } from './entities/item-keranjang.entity.js';
import type { Keranjang } from './entities/keranjang.entity.js';
import type { LaporanMasalah } from './entities/laporan-masalah.entity.js';
import type { Pembayaran } from './entities/pembayaran.entity.js';
import type { Pengiriman } from './entities/pengiriman.entity.js';
import type { Pesanan } from './entities/pesanan.entity.js';

function iso(value: Date | string | null | undefined): string | undefined {
  if (!value) return undefined;
  return value instanceof Date ? value.toISOString() : String(value);
}

export function toItemKeranjangResponse(item: ItemKeranjang): ItemKeranjangResponse {
  return {
    id: item.id,
    productId: item.productId,
    umkmId: item.umkmId,
    umkmName: item.umkmName,
    name: item.name,
    basePrice: item.basePrice,
    quantity: item.quantity,
    selectedOptions: item.selectedOptions ?? [],
    notes: item.notes ?? undefined,
    imageIcon: item.imageIcon,
    accent: item.accent,
    subtotal: item.hitungSubtotal(),
  };
}

export function toDetailItem(detail: DetailPesanan): OrderItem {
  return {
    productId: detail.productId,
    umkmId: detail.umkmId,
    name: detail.name,
    umkmName: detail.umkmName,
    umkmPhone: detail.umkmPhone ?? undefined,
    quantity: detail.quantity,
    unitPrice: detail.unitPrice,
    notes: detail.notes ?? undefined,
    imageIcon: detail.imageIcon,
    selectedOptions: detail.selectedOptions ?? [],
  };
}

export function toPembayaranResponse(pembayaran: Pembayaran): PembayaranResponse {
  return {
    id: pembayaran.id,
    pesananId: pembayaran.pesananId,
    metode: pembayaran.metode,
    status: pembayaran.status,
    jumlah: pembayaran.jumlah,
    createdAt: iso(pembayaran.createdAt),
    paidAt: iso(pembayaran.paidAt) ?? null,
  };
}

export function toPengirimanResponse(pengiriman: Pengiriman): PengirimanResponse {
  return {
    id: pengiriman.id,
    pesananId: pengiriman.pesananId,
    alamatTujuan: pengiriman.alamatTujuan,
    status: pengiriman.status,
    estimasiTiba: iso(pengiriman.estimasiTiba) ?? null,
    kurir: pengiriman.kurir ?? null,
    catatan: pengiriman.catatan ?? null,
    createdAt: iso(pengiriman.createdAt),
    updatedAt: iso(pengiriman.updatedAt),
  };
}

export function toLaporanResponse(laporan: LaporanMasalah): LaporanMasalahResponse {
  return {
    id: laporan.id,
    pesananId: laporan.pesananId,
    userId: laporan.userId,
    umkmId: laporan.umkmId,
    uraian: laporan.uraian,
    status: laporan.status,
    solusi: laporan.solusi ?? null,
    createdAt: iso(laporan.createdAt) ?? new Date().toISOString(),
    processedAt: iso(laporan.processedAt) ?? null,
  };
}

export function toPesananResponse(
  pesanan: Pesanan,
  details: DetailPesanan[],
  pengiriman?: Pengiriman | null,
): PesananResponse {
  return {
    id: pesanan.id,
    code: pesanan.code,
    invoiceNo: pesanan.invoiceNo ?? undefined,
    status: pesanan.status,
    statusLabel: pesanan.statusLabel,
    items: details.map((detail) => toDetailItem(detail)),
    subtotal: pesanan.subtotal,
    shipping: pesanan.shipping,
    discount: pesanan.discount,
    total: pesanan.total,
    paymentMethod: pesanan.paymentMethod,
    deliveryMethod: pesanan.deliveryMethod,
    address: pesanan.address ?? undefined,
    createdAt: iso(pesanan.createdAt) ?? new Date().toISOString(),
    etaText: pesanan.etaText ?? undefined,
    timeline: pesanan.timeline ?? [],
    courier: pesanan.courier ?? undefined,
    confirmedAt: iso(pesanan.confirmedAt) ?? null,
    paymentStatus: pesanan.paymentStatus,
    source: pesanan.source,
    reviewed: pesanan.reviewed,
    customerName: pesanan.customerName,
    customerPhone: pesanan.customerPhone,
    notes: pesanan.notes,
    cancelReason: pesanan.cancelReason ?? null,
    pengiriman: pengiriman ? toPengirimanResponse(pengiriman) : null,
  };
}

export function toKeranjangResponse(
  keranjang: Keranjang | null,
  items: ItemKeranjang[],
): { id: string | null; items: ItemKeranjangResponse[]; itemCount: number; subtotal: number } {
  const mapped = items.map((item) => toItemKeranjangResponse(item));
  return {
    id: keranjang?.id ?? null,
    items: mapped,
    itemCount: mapped.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: keranjang ? keranjang.hitungTotal(items) : 0,
  };
}
