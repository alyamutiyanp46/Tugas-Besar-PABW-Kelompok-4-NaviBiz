/**
 * Entity types — disusun agar mudah dipetakan ke DTO NestJS & tabel Supabase.
 * Semua ID memakai string (UUID di backend nanti).
 */

export type Role = 'konsumen' | 'umkm' | 'admin';

export interface UserStats {
  totalOrders: number;
  favorites: number;
  rewardPoints: number;
}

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

export interface AuthSession {
  accessToken: string;
  refreshToken?: string;
  user: User;
}

export interface OtpChallenge {
  phone: string;
  expiresInSeconds: number;
  /** Hanya ada di mode mock; backend asli tidak mengirim OTP ke client. */
  demoCode?: string;
}

export interface LoginInput {
  phone: string;
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  /** Token warna background tile (lihat tokens.css). */
  tone: 'cyan' | 'purple' | 'blue' | 'gray';
}

export interface Address {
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

export interface Umkm {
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
  isFavorite?: boolean;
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

export interface Product {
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

export interface SelectedOption {
  groupId: string;
  groupLabel: string;
  valueId: string;
  label: string;
  priceDelta: number;
}

export interface CartItem {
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
}

export type PaymentMethodId = 'qris' | 'transfer' | 'cod';

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  description: string;
  icon: string;
}

export type DeliveryMethodId = 'pickup' | 'delivery';

export interface DeliveryMethod {
  id: DeliveryMethodId;
  label: string;
  description: string;
  icon: string;
  fee: number;
}

export type OrderStatus = 'diproses' | 'dikirim' | 'selesai' | 'dibatalkan';

export interface OrderItem {
  productId: string;
  name: string;
  umkmName: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
  imageIcon: string;
}

export interface Courier {
  name: string;
  vehicle: string;
  plate: string;
  rating: number;
  deliveries: number;
}

export interface OrderTimelineStep {
  title: string;
  description: string;
  time?: string;
  state: 'done' | 'active' | 'upcoming';
}

export interface Order {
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
  address?: Address;
  createdAt: string;
  etaText?: string;
  timeline: OrderTimelineStep[];
  courier?: Courier;
}

export interface CreateOrderInput {
  items: CartItem[];
  addressId?: string;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
}

export type NotificationType = 'order' | 'promo' | 'product';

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

export interface Promo {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
}

export interface Review {
  id: string;
  authorName: string;
  authorColor: string;
  rating: number;
  timeAgo: string;
  body: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ListParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface UmkmListParams extends ListParams {
  category?: string;
  radiusKm?: number;
  openNow?: boolean;
  sort?: 'terdekat' | 'rating' | 'populer';
}

export interface OrderListParams {
  status?: 'aktif' | 'selesai' | 'dibatalkan';
  page?: number;
  pageSize?: number;
}

export interface NotificationListParams {
  type?: 'all' | NotificationType;
  page?: number;
  pageSize?: number;
}

export interface UpdateProfileInput {
  name: string;
  email: string;
  phone: string;
  location: string;
  avatarUrl?: string | null;
}

export interface AddressInput {
  label: string;
  recipient: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  isPrimary?: boolean;
}

export interface ProfileSettings {
  pushOrderUpdates: boolean;
  pushPromos: boolean;
  darkMode: boolean;
  language: string;
}
