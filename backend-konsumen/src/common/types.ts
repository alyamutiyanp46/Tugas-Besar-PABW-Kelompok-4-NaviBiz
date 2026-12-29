/** Tipe domain bersama — mengikuti class diagram & sequence diagram SRS Modul 4. */

export type Role = 'konsumen' | 'umkm' | 'admin';

export type PaymentMethodId = 'qris' | 'transfer' | 'cod';
export type DeliveryMethodId = 'pickup' | 'delivery';
export type OrderStatus = 'diproses' | 'dikirim' | 'selesai' | 'dibatalkan';
export type OrderSource = 'aplikasi' | 'whatsapp';
export type PaymentStatus = 'menunggu' | 'berhasil' | 'gagal';
export type DeliveryStatus = 'menunggu' | 'disiapkan' | 'dalam_pengiriman' | 'terkirim' | 'dibatalkan';
export type ReportStatus = 'diproses' | 'selesai';
export type NotificationCategory = 'pesanan' | 'promo' | 'forum' | 'pelatihan' | 'produk';
export type NotificationType = 'order' | 'promo' | 'product' | 'forum' | 'pelatihan';

export interface UserStats {
  totalOrders: number;
  favorites: number;
  rewardPoints: number;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Alias nama & WhatsApp yang dipakai frontend Pemilik UMKM. */
  full_name: string;
  whatsapp_number: string;
  location: string;
  avatarUrl?: string | null;
  role: Role;
  stats: UserStats;
}

export interface AuthSessionResponse {
  accessToken: string;
  user: UserResponse;
}

export interface ProductOptionValue {
  id: string;
  label: string;
  priceDelta: number;
}

export interface ProductOptionGroup {
  id: string;
  label: string;
  required: boolean;
  values: ProductOptionValue[];
}

export interface SelectedOption {
  groupId: string;
  groupLabel: string;
  valueId: string;
  label: string;
  priceDelta: number;
}

export interface OrderItem {
  productId: string;
  umkmId?: string;
  name: string;
  umkmName: string;
  umkmPhone?: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
  imageIcon: string;
  selectedOptions?: SelectedOption[];
}

export interface OrderTimelineStep {
  title: string;
  description: string;
  time?: string;
  state: 'done' | 'active' | 'upcoming';
}

export interface Courier {
  name: string;
  vehicle: string;
  plate: string;
  rating: number;
  deliveries: number;
  phone?: string;
}

export interface AddressSnapshot {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary: boolean;
}

export type AddressResponse = AddressSnapshot;
export type Address = AddressSnapshot;

export interface Category {
  id: string;
  name: string;
  icon: string;
  tone: 'cyan' | 'purple' | 'blue' | 'gray';
}

export interface Promo {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
}

/** Toko pada katalog konsumen (class `Toko` di SRS). */
export interface Toko {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  area: string;
  address: string;
  openNow: boolean;
  hours: string;
  phone: string;
  priceRange: string;
  tags: string[];
  description: string;
  imageIcon: string;
  accent: string;
}

export interface TokoResponse extends Toko {
  isFavorite: boolean;
}

export interface Produk {
  id: string;
  umkmId: string;
  name: string;
  description: string;
  price: number;
  rating: number;
  reviewCount: number;
  imageIcon: string;
  accent: string;
  featured: boolean;
  optionGroups: ProductOptionGroup[];
}

export interface ProdukResponse extends Produk {
  stock: number;
}

/** Ulasan (class `Ulasan` di SRS). */
export interface Ulasan {
  id: string;
  authorName: string;
  authorColor: string;
  rating: number;
  timeAgo: string;
  body: string;
}

export interface UlasanResponse extends Ulasan {
  umkmId?: string;
  pesananId?: string | null;
  createdAt?: string;
}

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  description: string;
  icon: string;
}

export interface DeliveryMethod {
  id: DeliveryMethodId;
  label: string;
  description: string;
  icon: string;
  fee: number;
}

export interface PembayaranResponse {
  id: string;
  pesananId?: string | null;
  metode: PaymentMethodId;
  status: PaymentStatus;
  jumlah: number;
  createdAt?: string;
  paidAt?: string | null;
}

export interface PengirimanResponse {
  id: string;
  pesananId: string;
  alamatTujuan: string;
  status: DeliveryStatus;
  estimasiTiba?: string | null;
  kurir?: Courier | null;
  catatan?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface LaporanMasalahResponse {
  id: string;
  pesananId: string;
  userId: string;
  umkmId: string;
  uraian: string;
  status: ReportStatus;
  solusi?: string | null;
  createdAt: string;
  processedAt?: string | null;
}

export interface PesananResponse {
  id: string;
  code: string;
  invoiceNo?: string;
  status: OrderStatus;
  statusLabel: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethodId;
  deliveryMethod: DeliveryMethodId;
  address?: AddressSnapshot;
  createdAt: string;
  etaText?: string;
  timeline: OrderTimelineStep[];
  courier?: Courier;
  confirmedAt?: string | null;
  paymentStatus?: PaymentStatus;
  source?: OrderSource;
  reviewed?: boolean;
  customerName?: string | null;
  customerPhone?: string | null;
  notes?: string | null;
  pengiriman?: PengirimanResponse | null;
}

export interface ItemKeranjangResponse {
  id: string;
  productId: string;
  umkmId: string;
  umkmName: string;
  name: string;
  basePrice: number;
  quantity: number;
  selectedOptions: SelectedOption[];
  notes?: string;
  imageIcon: string;
  accent: string;
  subtotal: number;
}

export interface KeranjangResponse {
  id: string | null;
  items: ItemKeranjangResponse[];
  itemCount: number;
  subtotal: number;
}

export interface CheckoutSummaryResponse {
  items: ItemKeranjangResponse[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  alamat?: AddressSnapshot | null;
  deliveryMethod: DeliveryMethodId;
  metodePengiriman: DeliveryMethod[];
  metodePembayaran: PaymentMethod[];
}

export interface LacakPesananResponse {
  pesanan: PesananResponse;
  pengiriman: PengirimanResponse | null;
  status: OrderStatus;
  statusLabel: string;
  estimasiTiba?: string | null;
  timeline: OrderTimelineStep[];
  kurir?: Courier | null;
}

export interface PesanUlangResponse {
  keranjang: KeranjangResponse;
  checkout: CheckoutSummaryResponse;
}

export interface FeedbackPemilikResponse {
  toko: { id: string; name: string; rating: number; reviewCount: number };
  rating: number;
  totalUlasan: number;
  ulasan: UlasanResponse[];
  laporan: LaporanMasalahResponse[];
}

export interface InformasiPembinaanResponse {
  id: string;
  judul: string;
  jenis: string;
  isi: string;
  tanggal?: string | null;
  status: string;
  jumlahAkses: number;
  createdAt: string;
}

export interface AksesPembinaanResponse {
  id: string;
  informasiId: string;
  userId: string;
  umkmId?: string | null;
  waktuAkses: string;
}

export interface HitungAksesResponse {
  informasiId: string;
  jumlahAkses: number;
  jumlahUmkm: number;
  waktuAksesTerakhir?: string | null;
}

/** Bentuk notifikasi yang dikirim ke frontend (kompatibel dengan tipe `AppNotification`). */
export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  timeAgo: string;
  read: boolean;
  actionLabel?: string;
  actionHref?: string;
  icon: string;
}

export interface AppNotificationResponse extends AppNotification {
  kategori: NotificationCategory;
  isi: string;
  dibaca: boolean;
  createdAt: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Tipe akun pada data seed (tanpa password hash). */
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  avatarUrl?: string | null;
  role: Role;
  stats: UserStats;
}

export interface ProfileSettings {
  pushOrderUpdates: boolean;
  pushPromos: boolean;
  darkMode: boolean;
  language: string;
}
