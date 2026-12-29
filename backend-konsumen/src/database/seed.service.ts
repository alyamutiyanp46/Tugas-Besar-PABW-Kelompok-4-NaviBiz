import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Address } from '../addresses/entities/address.entity.js';
import type { AddressSnapshot, Courier, OrderStatus, OrderTimelineStep } from '../common/types.js';
import { DeliveryMethod } from '../checkout/entities/delivery-method.entity.js';
import { PaymentMethod } from '../checkout/entities/payment-method.entity.js';
import { Favorite } from '../favorites/entities/favorite.entity.js';
import { BusinessCategory } from '../owner/entities/business-category.entity.js';
import { ForumComment } from '../owner/entities/forum-comment.entity.js';
import { ForumPost } from '../owner/entities/forum-post.entity.js';
import { OwnerTransaction } from '../owner/entities/owner-transaction.entity.js';
import { Store } from '../owner/entities/store.entity.js';
import { Kategori } from '../pencarian/entities/kategori.entity.js';
import { Produk } from '../pencarian/entities/produk.entity.js';
import { Promo } from '../pencarian/entities/promo.entity.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { Ulasan } from '../pencarian/entities/ulasan.entity.js';
import { AksesPembinaan } from '../pembinaan/entities/akses-pembinaan.entity.js';
import { InformasiPembinaan } from '../pembinaan/entities/informasi-pembinaan.entity.js';
import { Notifikasi } from '../pembinaan/entities/notifikasi.entity.js';
import { DetailPesanan } from '../pesanan/entities/detail-pesanan.entity.js';
import { LaporanMasalah } from '../pesanan/entities/laporan-masalah.entity.js';
import { Pembayaran } from '../pesanan/entities/pembayaran.entity.js';
import { Pengiriman } from '../pesanan/entities/pengiriman.entity.js';
import { Pesanan } from '../pesanan/entities/pesanan.entity.js';
import { UserSettings } from '../users/entities/user-settings.entity.js';
import { User } from '../users/entities/user.entity.js';
import {
  ADMIN_DEMO_EMAIL,
  ADMIN_DEMO_PASSWORD,
  OWNER_DEMO_PASSWORD,
  seedAddresses,
  seedAdminUser,
  seedBusinessCategories,
  seedCategories,
  seedDeliveryMethods,
  seedInformasiPembinaan,
  seedNotifications,
  seedOrders,
  seedOwnerProducts,
  seedOwnerUmkm,
  seedOwnerUser,
  seedPaymentMethods,
  seedProducts,
  seedPromo,
  seedReviews,
  seedSettings,
  seedUmkms,
  seedUser,
} from './seed-data.js';

export const DEMO_EMAIL = 'budi.setiawan@example.com';
export const DEMO_PASSWORD = 'password123';

interface SeedOrderItemInput {
  productId: string;
  quantity: number;
  notes?: string | null;
}

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(UserSettings) private readonly settings: Repository<UserSettings>,
    @InjectRepository(Kategori) private readonly categories: Repository<Kategori>,
    @InjectRepository(Promo) private readonly promos: Repository<Promo>,
    @InjectRepository(Toko) private readonly tokos: Repository<Toko>,
    @InjectRepository(Produk) private readonly products: Repository<Produk>,
    @InjectRepository(Ulasan) private readonly ulasan: Repository<Ulasan>,
    @InjectRepository(Favorite) private readonly favorites: Repository<Favorite>,
    @InjectRepository(Address) private readonly addresses: Repository<Address>,
    @InjectRepository(PaymentMethod)
    private readonly paymentMethods: Repository<PaymentMethod>,
    @InjectRepository(DeliveryMethod)
    private readonly deliveryMethods: Repository<DeliveryMethod>,
    @InjectRepository(Pesanan) private readonly pesanan: Repository<Pesanan>,
    @InjectRepository(DetailPesanan)
    private readonly detailPesanan: Repository<DetailPesanan>,
    @InjectRepository(Pembayaran)
    private readonly pembayaran: Repository<Pembayaran>,
    @InjectRepository(Pengiriman)
    private readonly pengiriman: Repository<Pengiriman>,
    @InjectRepository(LaporanMasalah)
    private readonly laporan: Repository<LaporanMasalah>,
    @InjectRepository(Notifikasi)
    private readonly notifikasi: Repository<Notifikasi>,
    @InjectRepository(InformasiPembinaan)
    private readonly informasiPembinaan: Repository<InformasiPembinaan>,
    @InjectRepository(AksesPembinaan)
    private readonly aksesPembinaan: Repository<AksesPembinaan>,
    @InjectRepository(BusinessCategory)
    private readonly businessCategories: Repository<BusinessCategory>,
    @InjectRepository(Store) private readonly stores: Repository<Store>,
    @InjectRepository(OwnerTransaction)
    private readonly ownerTransactions: Repository<OwnerTransaction>,
    @InjectRepository(ForumPost) private readonly forumPosts: Repository<ForumPost>,
    @InjectRepository(ForumComment)
    private readonly forumComments: Repository<ForumComment>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seed();
  }

  async seed(): Promise<void> {
    await this.seedKonsumen();
    await this.seedAdmin();
    await this.seedOwner();
    await this.seedOwnerDemoOrders();
    await this.seedPembinaan();
  }

  private formatAddress(address: AddressSnapshot | null | undefined): string {
    if (!address) return 'Ambil di toko';
    return [address.street, address.city, address.province, address.postalCode]
      .filter((part) => Boolean(part && part.trim()))
      .join(', ');
  }

  private timelineSelesai(): OrderTimelineStep[] {
    return [
      { title: 'Pesanan dibuat', description: 'Pesanan diterima sistem', state: 'done' },
      { title: 'Pesanan dikonfirmasi', description: 'Pesanan dikonfirmasi penjual', state: 'done' },
      { title: 'Sedang disiapkan oleh UMKM', description: 'Pesanan disiapkan penjual', state: 'done' },
      { title: 'Dalam pengiriman', description: 'Pesanan diantar ke konsumen', state: 'done' },
      { title: 'Tiba di tujuan', description: 'Pesanan telah diterima', state: 'done' },
    ];
  }

  private timelineDikirim(): OrderTimelineStep[] {
    return [
      { title: 'Pesanan dibuat', description: 'Pesanan diterima sistem', state: 'done' },
      { title: 'Pesanan dikonfirmasi', description: 'Pesanan dikonfirmasi penjual', state: 'done' },
      { title: 'Sedang disiapkan oleh UMKM', description: 'Pesanan disiapkan penjual', state: 'done' },
      { title: 'Dalam pengiriman', description: 'Kurir sedang menuju lokasimu', state: 'active' },
      { title: 'Tiba di tujuan', description: 'Pesanan telah diterima', state: 'upcoming' },
    ];
  }

  /** Data awal role Konsumen (sama seperti mockDb frontend). */
  private async seedKonsumen(): Promise<void> {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    let demoUser = await this.users.findOne({ where: { email: seedUser.email } });
    if (!demoUser) {
      demoUser = await this.users.save({
        id: seedUser.id,
        name: seedUser.name,
        email: seedUser.email,
        phone: seedUser.phone,
        passwordHash,
        location: seedUser.location,
        avatarUrl: seedUser.avatarUrl ?? null,
        role: seedUser.role,
        rewardPoints: seedUser.stats.rewardPoints,
        createdAt: new Date('2024-01-01T08:00:00+07:00'),
      });
    }
    if (!(await this.settings.findOne({ where: { userId: demoUser.id } }))) {
      await this.settings.save({ userId: demoUser.id, ...seedSettings });
    }

    if ((await this.categories.count()) === 0) {
      await this.categories.save(
        seedCategories.map((category, index) => ({ ...category, sortOrder: index })),
      );
    }
    if ((await this.promos.count()) === 0) {
      await this.promos.save([{ ...seedPromo, active: true }]);
    }
    if ((await this.tokos.count()) === 0) {
      await this.tokos.save(seedUmkms.map((toko) => ({ ...toko, ownerUserId: null })));
    }
    if ((await this.products.count()) === 0) {
      await this.products.save(
        seedProducts.map((produk) => ({
          ...produk,
          stock: 50,
          storeId: null,
          cost: null,
          sku: null,
          categoryName: null,
          imagePath: null,
          isActive: true,
        })),
      );
    }
    if ((await this.paymentMethods.count()) === 0) {
      await this.paymentMethods.save(
        seedPaymentMethods.map((method, index) => ({ ...method, sortOrder: index })),
      );
    }
    if ((await this.deliveryMethods.count()) === 0) {
      await this.deliveryMethods.save(
        seedDeliveryMethods.map((method, index) => ({ ...method, sortOrder: index })),
      );
    }

    if ((await this.addresses.count({ where: { userId: demoUser.id } })) === 0) {
      await this.addresses.save(
        seedAddresses.map((address, index) => ({
          ...address,
          userId: demoUser.id,
          createdAt: new Date(Date.UTC(2024, 0, 1, 0, index)),
        })),
      );
    }

    if ((await this.ulasan.count()) === 0) {
      const now = Date.now();
      await this.ulasan.save(
        seedUmkms.flatMap((toko) =>
          seedReviews.map((review, index) => ({
            ...review,
            id: `rev_${toko.id}_${index + 1}`,
            umkmId: toko.id,
            pesananId: null,
            userId: null,
            createdAt: new Date(now - (index + 1) * 24 * 60 * 60 * 1000),
          })),
        ),
      );
    }

    if ((await this.favorites.count({ where: { userId: demoUser.id } })) === 0) {
      await this.favorites.save({
        id: 'fav_001',
        userId: demoUser.id,
        umkmId: 'umkm_001',
        createdAt: new Date('2024-05-01T09:00:00+07:00'),
      });
    }

    if ((await this.pesanan.count()) === 0) {
      await this.seedKonsumenOrders(demoUser);
    }

    if ((await this.notifikasi.count({ where: { userId: demoUser.id } })) === 0) {
      const notificationBaseTime = new Date('2024-05-12T10:20:00+07:00').getTime();
      const kategoriMap: Record<string, 'pesanan' | 'promo' | 'produk' | 'forum'> = {
        order: 'pesanan',
        promo: 'promo',
        product: 'produk',
      };
      await this.notifikasi.save(
        seedNotifications.map((notification, index) => ({
          id: notification.id,
          userId: demoUser.id,
          kategori: kategoriMap[notification.type] ?? 'pesanan',
          judul: notification.title,
          isi: notification.body,
          dibaca: notification.read,
          aksiLabel: notification.actionLabel ?? null,
          aksiHref: notification.actionHref ?? null,
          ikon: notification.icon,
          createdAt: new Date(notificationBaseTime - index * 60 * 60 * 1000),
        })),
      );
    }

    this.logger.log(
      `Seed konsumen siap: ${seedUmkms.length} toko, ${seedProducts.length} produk, ${seedOrders.length} pesanan demo.`,
    );
  }

  private async seedKonsumenOrders(demoUser: User): Promise<void> {
    const tokoById = new Map(seedUmkms.map((toko) => [toko.id, toko]));
    const address = seedAddresses[0];

    for (const order of seedOrders) {
      const createdAt = new Date(order.createdAt);
      const confirmedAt =
        order.status === 'dibatalkan'
          ? null
          : new Date(createdAt.getTime() + 5 * 60000);
      const items = order.items;

      await this.pesanan.save({
        id: order.id,
        userId: demoUser.id,
        code: order.code,
        invoiceNo: order.invoiceNo ?? null,
        status: order.status,
        statusLabel: order.statusLabel,
        subtotal: order.subtotal,
        shipping: order.shipping,
        discount: order.discount,
        total: order.total,
        paymentMethod: order.paymentMethod,
        deliveryMethod: order.deliveryMethod,
        address: order.address ?? null,
        createdAt,
        etaText: order.etaText ?? null,
        timeline: order.timeline,
        courier: order.courier ?? null,
        confirmedAt,
        source: 'aplikasi',
        paymentStatus: 'berhasil',
        reviewed: false,
        customerName: demoUser.name,
        customerPhone: demoUser.phone,
        notes: null,
      });

      await this.detailPesanan.save(
        items.map((item, index) => {
          const toko = item.umkmId ? tokoById.get(item.umkmId) : undefined;
          return {
            id: `det_${order.id}_${index + 1}`,
            pesananId: order.id,
            productId: item.productId,
            umkmId: item.umkmId ?? toko?.id ?? 'umkm_001',
            name: item.name,
            umkmName: item.umkmName,
            umkmPhone: item.umkmPhone ?? toko?.phone ?? null,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            selectedOptions: [],
            notes: item.notes ?? null,
            imageIcon: item.imageIcon,
          };
        }),
      );

      await this.pembayaran.save({
        id: `pay_${order.id}`,
        pesananId: order.id,
        metode: order.paymentMethod,
        status: 'berhasil',
        jumlah: order.total,
        createdAt,
        paidAt: createdAt,
      });

      if (order.deliveryMethod === 'delivery' && order.status !== 'dibatalkan') {
        const statusPengiriman =
          order.status === 'selesai'
            ? 'terkirim'
            : order.status === 'dikirim'
              ? 'dalam_pengiriman'
              : 'disiapkan';
        await this.pengiriman.save({
          id: `ship_${order.id}`,
          pesananId: order.id,
          alamatTujuan: this.formatAddress(order.address ?? address),
          status: statusPengiriman,
          estimasiTiba: new Date(createdAt.getTime() + 45 * 60000),
          kurir: order.courier ?? null,
          catatan: null,
          createdAt,
          updatedAt: createdAt,
        });
      }
    }
  }

  private async seedAdmin(): Promise<void> {
    const existing = await this.users.findOne({ where: { email: ADMIN_DEMO_EMAIL } });
    if (existing) return;
    const passwordHash = await bcrypt.hash(ADMIN_DEMO_PASSWORD, 10);
    const admin = await this.users.save({
      id: seedAdminUser.id,
      name: seedAdminUser.name,
      email: seedAdminUser.email,
      phone: seedAdminUser.phone,
      passwordHash,
      location: seedAdminUser.location,
      avatarUrl: null,
      role: 'admin',
      rewardPoints: 0,
      createdAt: new Date('2024-01-03T08:00:00+07:00'),
    });
    await this.settings.save({ userId: admin.id, ...seedSettings });
  }

  /** Data demo role Pemilik UMKM — idempoten, aman dijalankan pada database yang sudah berisi data. */
  private async seedOwner(): Promise<void> {
    if ((await this.businessCategories.count()) === 0) {
      await this.businessCategories.save(seedBusinessCategories);
    }

    let owner = await this.users.findOne({ where: { email: seedOwnerUser.email } });
    if (!owner) {
      const passwordHash = await bcrypt.hash(OWNER_DEMO_PASSWORD, 10);
      owner = await this.users.save({
        id: seedOwnerUser.id,
        name: seedOwnerUser.name,
        email: seedOwnerUser.email,
        phone: seedOwnerUser.phone,
        passwordHash,
        location: seedOwnerUser.location,
        avatarUrl: null,
        role: seedOwnerUser.role,
        rewardPoints: seedOwnerUser.stats.rewardPoints,
        createdAt: new Date('2024-01-02T08:00:00+07:00'),
      });
      await this.settings.save({ userId: owner.id, ...seedSettings });
    }

    let store = await this.stores.findOne({ where: { ownerUserId: owner.id } });
    if (!store) {
      store = await this.stores.save(
        this.stores.create({
          ownerUserId: owner.id,
          umkmId: seedOwnerUmkm.id,
          storeName: 'Warung Bu Sari',
          address: 'Jl. Merdeka No. 12, Jakarta',
          whatsappNumber: owner.phone,
          businessCategoryId: 1,
          businessCategoryOther: '',
          setupStep: 4,
          setupStatus: 'completed',
          createdAt: new Date('2024-01-02T08:05:00+07:00'),
        }),
      );
    }

    if (!(await this.tokos.findOne({ where: { id: seedOwnerUmkm.id } }))) {
      await this.tokos.save({ ...seedOwnerUmkm, ownerUserId: owner.id });
    }
    if (store.umkmId !== seedOwnerUmkm.id) {
      store.umkmId = seedOwnerUmkm.id;
      await this.stores.save(store);
    }

    const storeId = String(store.id);
    if ((await this.products.count({ where: { storeId } })) === 0) {
      await this.products.save(
        seedOwnerProducts.map((product) => ({ ...product, storeId })),
      );
    }

    if ((await this.ownerTransactions.count({ where: { storeId: store.id } })) === 0) {
      const now = new Date();
      const dateKey = (daysAgo: number): string => {
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      };
      const hoursAgo = (hours: number): Date => new Date(now.getTime() - hours * 60 * 60 * 1000);
      await this.ownerTransactions.save([
        {
          storeId: store.id,
          type: 'income',
          amount: 450000,
          category: 'Penjualan',
          description: 'Penjualan harian',
          transactionDate: dateKey(0),
          createdAt: hoursAgo(2),
        },
        {
          storeId: store.id,
          type: 'expense',
          amount: 120000,
          category: 'Bahan Baku',
          description: 'Beli beras & minyak',
          transactionDate: dateKey(0),
          createdAt: hoursAgo(4),
        },
        {
          storeId: store.id,
          type: 'income',
          amount: 780000,
          category: 'Penjualan',
          description: 'Penjualan kemarin',
          transactionDate: dateKey(1),
          createdAt: hoursAgo(26),
        },
        {
          storeId: store.id,
          type: 'expense',
          amount: 85000,
          category: 'Operasional',
          description: 'Biaya gas & listrik',
          transactionDate: dateKey(1),
          createdAt: hoursAgo(28),
        },
        {
          storeId: store.id,
          type: 'income',
          amount: 650000,
          category: 'Jasa',
          description: 'Pesanan catering',
          transactionDate: dateKey(2),
          createdAt: hoursAgo(50),
        },
      ]);
    }

    if ((await this.forumPosts.count()) === 0) {
      const now = new Date();
      const posts = await this.forumPosts.save([
        {
          author: 'Sari Dewi',
          title: '',
          body: 'Tips: foto produk dengan pencahayaan alami bisa meningkatkan penjualan. Coba foto di dekat jendela pagi hari!',
          category: 'Tips Bisnis',
          tags: '#TipsUMKM,#Marketing',
          image: null,
          likes: 12,
          createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        },
        {
          author: 'Budi Santoso',
          title: '',
          body: 'Bulan ini omzet batik handmade naik berkat kolaborasi dengan desainer lokal. Kualitas + storytelling itu kuncinya.',
          category: 'Fashion',
          tags: '#Batik,#Fashion',
          image: null,
          likes: 8,
          createdAt: new Date(now.getTime() - 5 * 60 * 60 * 1000),
        },
        {
          author: 'Dewi Rahayu',
          title: '',
          body: 'Ada yang punya tips menangani komplain pelanggan soal pesanan terlambat? Terima kasih sebelumnya.',
          category: 'Kuliner',
          tags: '#Katering,#CustomerService',
          image: null,
          likes: 4,
          createdAt: new Date(now.getTime() - 8 * 60 * 60 * 1000),
        },
      ]);
      await this.forumComments.save([
        {
          forumId: posts[0].id,
          author: 'Budi Santoso',
          text: 'Setuju, pencahayaan alami memang bikin foto lebih menarik!',
          createdAt: new Date(now.getTime() - 60 * 60 * 1000),
        },
      ]);
    }

    this.logger.log(
      `Seed pemilik UMKM siap: ${seedOwnerUser.email} / ${OWNER_DEMO_PASSWORD}`,
    );
  }

  /** Pesanan demo untuk alur PU-06..PU-08, KN-09, KN-10, dan PU-13 pada toko Warung Bu Sari. */
  private async seedOwnerDemoOrders(): Promise<void> {
    const sudahAda = await this.pesanan.count({ where: { source: 'whatsapp' } });
    if (sudahAda > 0) return;

    const owner = await this.users.findOne({ where: { email: seedOwnerUser.email } });
    const toko = await this.tokos.findOne({ where: { id: seedOwnerUmkm.id } });
    const demoUser = await this.users.findOne({ where: { email: seedUser.email } });
    if (!owner || !toko || !demoUser) return;

    const ownerProducts = await this.products.find({
      where: { umkmId: seedOwnerUmkm.id },
      order: { id: 'ASC' },
    });
    const productById = new Map(ownerProducts.map((produk) => [produk.id, produk]));
    const address = await this.addresses.findOne({
      where: { userId: demoUser.id, isPrimary: true },
    });
    const addressSnapshot: AddressSnapshot | null = address
      ? {
          id: address.id,
          label: address.label,
          recipient: address.recipient,
          phone: address.phone,
          street: address.street,
          city: address.city,
          province: address.province,
          postalCode: address.postalCode,
          isPrimary: address.isPrimary,
        }
      : null;

    const buat = async (input: {
      id: string;
      code: string;
      userId: string | null;
      source: 'aplikasi' | 'whatsapp';
      customerName: string | null;
      customerPhone: string | null;
      items: SeedOrderItemInput[];
      deliveryMethod: 'pickup' | 'delivery';
      paymentMethod: 'qris' | 'transfer' | 'cod';
      paymentStatus: 'menunggu' | 'berhasil';
      status: OrderStatus;
      statusLabel: string;
      confirmedAt: Date | null;
      createdAt: Date;
      address: AddressSnapshot | null;
      timeline: OrderTimelineStep[];
      etaText: string | null;
      courier: Courier | null;
      notes: string | null;
    }) => {
      const details = input.items.map((item, index) => {
        const produk = productById.get(item.productId);
        const price = produk?.price ?? 0;
        return {
          id: `det_${input.id}_${index + 1}`,
          pesananId: input.id,
          productId: item.productId,
          umkmId: seedOwnerUmkm.id,
          name: produk?.name ?? item.productId,
          umkmName: toko.name,
          umkmPhone: toko.phone,
          quantity: item.quantity,
          unitPrice: price,
          selectedOptions: [],
          notes: item.notes ?? null,
          imageIcon: produk?.imageIcon ?? 'restaurant',
        };
      });
      const subtotal = details.reduce((sum, detail) => sum + detail.unitPrice * detail.quantity, 0);
      const shipping = input.deliveryMethod === 'delivery' ? 10000 : 0;
      const discount = subtotal >= 20000 ? 5000 : 0;
      const total = subtotal + shipping - discount;

      await this.pesanan.save({
        id: input.id,
        userId: input.userId,
        code: input.code,
        invoiceNo: null,
        status: input.status,
        statusLabel: input.statusLabel,
        subtotal,
        shipping,
        discount,
        total,
        paymentMethod: input.paymentMethod,
        deliveryMethod: input.deliveryMethod,
        address: input.address,
        createdAt: input.createdAt,
        etaText: input.etaText,
        timeline: input.timeline,
        courier: input.courier,
        confirmedAt: input.confirmedAt,
        source: input.source,
        paymentStatus: input.paymentStatus,
        reviewed: false,
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        notes: input.notes,
      });
      await this.detailPesanan.save(details);
      await this.pembayaran.save({
        id: `pay_${input.id}`,
        pesananId: input.id,
        metode: input.paymentMethod,
        status: input.paymentStatus,
        jumlah: total,
        createdAt: input.createdAt,
        paidAt: input.paymentStatus === 'berhasil' ? input.createdAt : null,
      });
      return { details, total };
    };

    const now = Date.now();
    const menitLalu = (minutes: number) => new Date(now - minutes * 60000);
    const jamLalu = (hours: number) => new Date(now - hours * 60 * 60000);

    // 1. Pesanan WhatsApp baru (masuk, belum dikonfirmasi)
    await buat({
      id: 'ord_wa_001',
      code: '#NB-9931',
      userId: null,
      source: 'whatsapp',
      customerName: 'Andi Pratama',
      customerPhone: '+62 812-3456-7890',
      items: [
        { productId: 'prd_owner_001', quantity: 2 },
        { productId: 'prd_owner_002', quantity: 1 },
      ],
      deliveryMethod: 'delivery',
      paymentMethod: 'cod',
      paymentStatus: 'menunggu',
      status: 'diproses',
      statusLabel: 'MENUNGGU KONFIRMASI',
      confirmedAt: null,
      createdAt: menitLalu(10),
      address: {
        id: 'whatsapp_wa_001',
        label: 'Alamat WhatsApp',
        recipient: 'Andi Pratama',
        phone: '+62 812-3456-7890',
        street: 'Jl. Merdeka No. 5, Jakarta',
        city: '',
        province: '',
        postalCode: '',
        isPrimary: false,
      },
      timeline: [
        { title: 'Pesanan dibuat', description: 'Menunggu konfirmasi dari penjual', state: 'active' },
      ],
      etaText: '15 - 20 Menit lagi',
      courier: null,
      notes: 'Pesanan masuk melalui WhatsApp.',
    });

    // 2. Pesanan WhatsApp baru (ambil sendiri)
    await buat({
      id: 'ord_wa_002',
      code: '#NB-9932',
      userId: null,
      source: 'whatsapp',
      customerName: 'Siti Aminah',
      customerPhone: '+62 821-1122-3344',
      items: [{ productId: 'prd_owner_003', quantity: 1 }],
      deliveryMethod: 'pickup',
      paymentMethod: 'cod',
      paymentStatus: 'menunggu',
      status: 'diproses',
      statusLabel: 'MENUNGGU KONFIRMASI',
      confirmedAt: null,
      createdAt: menitLalu(25),
      address: null,
      timeline: [
        { title: 'Pesanan dibuat', description: 'Menunggu konfirmasi dari penjual', state: 'active' },
      ],
      etaText: 'Siap diambil 10 Menit lagi',
      courier: null,
      notes: 'Pesanan masuk melalui WhatsApp.',
    });

    // 3. Pesanan aplikasi yang belum dikonfirmasi (untuk PU-06)
    await buat({
      id: 'ord_owner_001',
      code: '#NB-9933',
      userId: demoUser.id,
      source: 'aplikasi',
      customerName: demoUser.name,
      customerPhone: demoUser.phone,
      items: [
        { productId: 'prd_owner_001', quantity: 1 },
        { productId: 'prd_owner_002', quantity: 1 },
      ],
      deliveryMethod: 'delivery',
      paymentMethod: 'qris',
      paymentStatus: 'berhasil',
      status: 'diproses',
      statusLabel: 'MENUNGGU KONFIRMASI',
      confirmedAt: null,
      createdAt: menitLalu(40),
      address: addressSnapshot,
      timeline: [
        { title: 'Pesanan dibuat', description: 'Menunggu konfirmasi dari penjual', state: 'active' },
      ],
      etaText: '15 - 20 Menit lagi',
      courier: null,
      notes: null,
    });

    // 4. Pesanan selesai + ulasan (untuk KN-09 & PU-13)
    await buat({
      id: 'ord_owner_002',
      code: '#NB-9902',
      userId: demoUser.id,
      source: 'aplikasi',
      customerName: demoUser.name,
      customerPhone: demoUser.phone,
      items: [{ productId: 'prd_owner_004', quantity: 2 }],
      deliveryMethod: 'delivery',
      paymentMethod: 'transfer',
      paymentStatus: 'berhasil',
      status: 'selesai',
      statusLabel: 'SELESAI',
      confirmedAt: jamLalu(49),
      createdAt: jamLalu(50),
      address: addressSnapshot,
      timeline: this.timelineSelesai(),
      etaText: 'Sudah tiba di tujuan',
      courier: null,
      notes: null,
    });
    await this.pengiriman.save({
      id: 'ship_ord_owner_002',
      pesananId: 'ord_owner_002',
      alamatTujuan: this.formatAddress(addressSnapshot),
      status: 'terkirim',
      estimasiTiba: jamLalu(49),
      kurir: null,
      catatan: null,
      createdAt: jamLalu(49),
      updatedAt: jamLalu(48),
    });
    await this.ulasan.save({
      id: 'rev_owner_001',
      umkmId: seedOwnerUmkm.id,
      pesananId: 'ord_owner_002',
      userId: demoUser.id,
      authorName: demoUser.name,
      authorColor: '#bfdbfe',
      rating: 5,
      timeAgo: '2 hari yang lalu',
      body: 'Keripik singkongnya renyah dan pedasnya pas. Pengiriman cepat!',
      createdAt: jamLalu(47),
    });
    await this.pesanan.update({ id: 'ord_owner_002' }, { reviewed: true });
    if (toko.reviewCount === 0) {
      toko.rating = 5;
      toko.reviewCount = 1;
      await this.tokos.save(toko);
    }

    // 5. Pesanan dalam pengiriman + laporan masalah (untuk KN-07, KN-10, PU-08, PU-13)
    await buat({
      id: 'ord_owner_003',
      code: '#NB-9920',
      userId: demoUser.id,
      source: 'aplikasi',
      customerName: demoUser.name,
      customerPhone: demoUser.phone,
      items: [{ productId: 'prd_owner_003', quantity: 1 }],
      deliveryMethod: 'delivery',
      paymentMethod: 'cod',
      paymentStatus: 'berhasil',
      status: 'dikirim',
      statusLabel: 'DALAM PENGIRIMAN',
      confirmedAt: jamLalu(3),
      createdAt: jamLalu(4),
      address: addressSnapshot,
      timeline: this.timelineDikirim(),
      etaText: '10 Menit lagi',
      courier: {
        name: 'Budi Darmawan',
        vehicle: 'Honda Vario',
        plate: 'B 1234 UM',
        rating: 4.9,
        deliveries: 500,
        phone: '081298765432',
      },
      notes: null,
    });
    await this.pengiriman.save({
      id: 'ship_ord_owner_003',
      pesananId: 'ord_owner_003',
      alamatTujuan: this.formatAddress(addressSnapshot),
      status: 'dalam_pengiriman',
      estimasiTiba: new Date(now + 10 * 60000),
      kurir: {
        name: 'Budi Darmawan',
        vehicle: 'Honda Vario',
        plate: 'B 1234 UM',
        rating: 4.9,
        deliveries: 500,
        phone: '081298765432',
      },
      catatan: null,
      createdAt: jamLalu(3),
      updatedAt: jamLalu(1),
    });
    await this.laporan.save({
      id: 'lap_owner_001',
      pesananId: 'ord_owner_003',
      userId: demoUser.id,
      umkmId: seedOwnerUmkm.id,
      uraian: 'Pesanan belum sampai padahal status sudah dalam pengiriman.',
      status: 'selesai',
      solusi: 'Kurir sedang menuju lokasi. Estimasi tiba 10 menit lagi.',
      createdAt: jamLalu(1),
      processedAt: jamLalu(1),
    });

    // Notifikasi untuk pemilik toko
    await this.notifikasi.save([
      {
        id: 'notif_owner_001',
        userId: owner.id,
        kategori: 'pesanan',
        judul: 'Pesanan Masuk',
        isi: 'Pesanan #NB-9931 dari Andi Pratama (WhatsApp) menunggu konfirmasi.',
        dibaca: false,
        aksiLabel: 'Konfirmasi Pesanan',
        aksiHref: '/pesanan-wa',
        ikon: 'receipt_long',
        createdAt: menitLalu(10),
      },
      {
        id: 'notif_owner_002',
        userId: owner.id,
        kategori: 'pesanan',
        judul: 'Ulasan Baru',
        isi: `${demoUser.name} memberi rating 5 untuk Warung Bu Sari.`,
        dibaca: false,
        aksiLabel: 'Lihat Feedback',
        aksiHref: '/feedback',
        ikon: 'star',
        createdAt: jamLalu(47),
      },
      {
        id: 'notif_owner_003',
        userId: owner.id,
        kategori: 'pesanan',
        judul: 'Laporan Masalah Baru',
        isi: 'Pesanan #NB-9920: Pesanan belum sampai padahal status sudah dalam pengiriman.',
        dibaca: false,
        aksiLabel: 'Lihat Laporan',
        aksiHref: '/feedback',
        ikon: 'report_problem',
        createdAt: jamLalu(1),
      },
    ]);

    this.logger.log('Seed pesanan & feedback Pemilik UMKM selesai.');
  }

  /** Gambar 75 — informasi pembinaan + akses + notifikasi pelatihan. */
  private async seedPembinaan(): Promise<void> {
    if ((await this.informasiPembinaan.count()) > 0) return;

    const admin = await this.users.findOne({ where: { email: ADMIN_DEMO_EMAIL } });
    const owner = await this.users.findOne({ where: { email: seedOwnerUser.email } });
    const now = Date.now();

    await this.informasiPembinaan.save(
      seedInformasiPembinaan.map((item, index) => ({
        id: item.id,
        judul: item.judul,
        jenis: item.jenis,
        isi: item.isi,
        tanggal: item.tanggal,
        status: 'terbit' as const,
        dibuatOleh: admin?.id ?? null,
        createdAt: new Date(now - (index + 1) * 24 * 60 * 60 * 1000),
      })),
    );

    if (owner) {
      const toko = await this.tokos.findOne({ where: { ownerUserId: owner.id } });
      await this.aksesPembinaan.save([
        {
          id: 'akses_001',
          informasiId: 'pembinaan_001',
          userId: owner.id,
          umkmId: toko?.id ?? null,
          waktuAkses: new Date(now - 2 * 60 * 60 * 1000),
        },
        {
          id: 'akses_002',
          informasiId: 'pembinaan_002',
          userId: owner.id,
          umkmId: toko?.id ?? null,
          waktuAkses: new Date(now - 5 * 60 * 60 * 1000),
        },
      ]);

      const sudahAdaNotif = await this.notifikasi.count({
        where: { userId: owner.id, kategori: 'pelatihan' },
      });
      if (sudahAdaNotif === 0) {
        await this.notifikasi.save(
          seedInformasiPembinaan
            .filter((item) => item.jenis === 'pelatihan')
            .map((item, index) => ({
              id: `notif_pelatihan_${index + 1}`,
              userId: owner.id,
              kategori: 'pelatihan' as const,
              judul: 'Informasi Pelatihan Baru',
              isi: `${item.judul} — ${item.isi}`,
              dibaca: false,
              aksiLabel: 'Lihat Detail',
              aksiHref: `/pembinaan/${item.id}`,
              ikon: 'school',
              createdAt: new Date(now - (index + 1) * 24 * 60 * 60 * 1000),
            })),
        );
      }
    }
  }
}
