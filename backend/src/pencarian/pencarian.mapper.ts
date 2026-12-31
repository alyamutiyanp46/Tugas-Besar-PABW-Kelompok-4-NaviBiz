import type {
  ProdukResponse,
  TokoResponse,
  UlasanResponse,
} from '../common/types.js';
import type { Produk } from './entities/produk.entity.js';
import type { Toko } from './entities/toko.entity.js';
import type { Ulasan } from './entities/ulasan.entity.js';

export function toTokoResponse(toko: Toko, isFavorite: boolean): TokoResponse {
  return {
    id: toko.id,
    name: toko.getNama(),
    category: toko.category,
    rating: toko.rating,
    reviewCount: toko.reviewCount,
    distanceKm: toko.distanceKm,
    area: toko.area,
    address: toko.getLokasi(),
    openNow: toko.openNow,
    hours: toko.getJamOperasional(),
    phone: toko.phone,
    priceRange: toko.priceRange,
    tags: toko.tags,
    description: toko.description,
    imageIcon: toko.imageIcon,
    accent: toko.accent,
    isFavorite,
  };
}

export function toProdukResponse(produk: Produk): ProdukResponse {
  return {
    id: produk.id,
    umkmId: produk.umkmId,
    name: produk.getNama(),
    description: produk.description,
    price: produk.getHarga(),
    rating: produk.rating,
    reviewCount: produk.reviewCount,
    imageIcon: produk.imageIcon,
    accent: produk.accent,
    featured: produk.featured,
    optionGroups: produk.optionGroups ?? [],
    stock: produk.stock,
  };
}

export function toUlasanResponse(ulasan: Ulasan): UlasanResponse {
  return {
    id: ulasan.id,
    umkmId: ulasan.umkmId,
    pesananId: ulasan.pesananId,
    userId: ulasan.userId,
    authorName: ulasan.authorName,
    authorColor: ulasan.authorColor,
    rating: ulasan.getRating(),
    timeAgo: ulasan.timeAgo,
    body: ulasan.body,
    createdAt:
      ulasan.createdAt instanceof Date
        ? ulasan.createdAt.toISOString()
        : String(ulasan.createdAt),
  };
}
