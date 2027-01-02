import {
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import type {
  AddressSnapshot,
  CheckoutSummaryResponse,
  Courier,
  DeliveryMethodId,
  DeliveryStatus,
  FeedbackPemilikResponse,
  KeranjangResponse,
  LacakPesananResponse,
  LaporanMasalahResponse,
  OrderTimelineStep,
  Paginated,
  PengirimanResponse,
  PesanUlangResponse,
  PesananResponse,
  SelectedOption,
  UlasanResponse,
} from '../common/types.js';
import { newId } from '../common/utils/id.js';
import { paginate } from '../common/utils/pagination.js';
import { Address } from '../addresses/entities/address.entity.js';
import { DeliveryMethod } from '../checkout/entities/delivery-method.entity.js';
import { PaymentMethod } from '../checkout/entities/payment-method.entity.js';
import { NotifikasiService } from '../pembinaan/notifikasi.service.js';
import { Produk } from '../pencarian/entities/produk.entity.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { Ulasan } from '../pencarian/entities/ulasan.entity.js';
import { toUlasanResponse } from '../pencarian/pencarian.mapper.js';
import { Store } from '../owner/entities/store.entity.js';
import { UsersService } from '../users/users.service.js';
import type { BeriUlasanDto } from './dto/beri-ulasan.dto.js';
import type { CheckoutQueryDto, TambahKeranjangDto, UbahItemKeranjangDto } from './dto/keranjang.dto.js';
import type { CreatePesananDto } from './dto/create-pesanan.dto.js';
import type { LaporkanMasalahDto } from './dto/laporan.dto.js';
import type {
  ListPesananMasukQueryDto,
  ListPesananQueryDto,
} from './dto/list-pesanan-query.dto.js';
import type {
  AturPengirimanDto,
  PerbaruiPengirimanDto,
  PesananWhatsappDto,
  UbahStatusPesananDto,
} from './dto/owner-pesanan.dto.js';
import { DetailPesanan } from './entities/detail-pesanan.entity.js';
import { ItemKeranjang } from './entities/item-keranjang.entity.js';
import { Keranjang } from './entities/keranjang.entity.js';
import { LaporanMasalah } from './entities/laporan-masalah.entity.js';
import { Pembayaran } from './entities/pembayaran.entity.js';
import { Pengiriman } from './entities/pengiriman.entity.js';
import { Pesanan } from './entities/pesanan.entity.js';
import {
  toItemKeranjangResponse,
  toKeranjangResponse,
  toLaporanResponse,
  toPembayaranResponse,
  toPengirimanResponse,
  toPesananResponse,
} from './pesanan.mapper.js';

type TimelineStage = 'dibuat' | 'dikonfirmasi' | 'dikirim' | 'selesai' | 'dibatalkan';

interface ItemPesananInput {
  productId: string;
  quantity: number;
  selectedOptions?: { groupId: string; valueId: string }[];
  notes?: string;
}

@Injectable()
export class PesananService {
  constructor(
    @InjectRepository(Pesanan) private readonly pesananRepo: Repository<Pesanan>,
    @InjectRepository(DetailPesanan) private readonly detailRepo: Repository<DetailPesanan>,
    @InjectRepository(Pembayaran) private readonly pembayaranRepo: Repository<Pembayaran>,
    @InjectRepository(Pengiriman) private readonly pengirimanRepo: Repository<Pengiriman>,
    @InjectRepository(LaporanMasalah) private readonly laporanRepo: Repository<LaporanMasalah>,
    @InjectRepository(Keranjang) private readonly keranjangRepo: Repository<Keranjang>,
    @InjectRepository(ItemKeranjang) private readonly itemRepo: Repository<ItemKeranjang>,
    @InjectRepository(Produk) private readonly produkRepo: Repository<Produk>,
    @InjectRepository(Toko) private readonly tokoRepo: Repository<Toko>,
    @InjectRepository(Ulasan) private readonly ulasanRepo: Repository<Ulasan>,
    @InjectRepository(Address) private readonly addressRepo: Repository<Address>,
    @InjectRepository(PaymentMethod) private readonly paymentMethodRepo: Repository<PaymentMethod>,
    @InjectRepository(DeliveryMethod) private readonly deliveryMethodRepo: Repository<DeliveryMethod>,
    @InjectRepository(Store) private readonly storeRepo: Repository<Store>,
    private readonly usersService: UsersService,
    private readonly notifikasiService: NotifikasiService,
  ) {}

  // ── Helper umum ────────────────────────────────────────────────────────────

  private toAddressSnapshot(address: Address): AddressSnapshot {
    return {
      id: address.id,
      label: address.label,
      recipient: address.recipient,
      phone: address.phone,
      street: address.street,
      city: address.city,
      province: address.province,
      postalCode: address.postalCode,
      isPrimary: address.isPrimary,
    };
  }

  private formatAddress(address: AddressSnapshot | null | undefined): string {
    if (!address) return 'Ambil di toko';
    const parts = [
      address.street,
      address.city,
      address.province,
      address.postalCode,
    ].filter((part) => Boolean(part && part.trim()));
    return parts.join(', ') || 'Ambil di toko';
  }

  private addressRequired(): UnprocessableEntityException {
    return new UnprocessableEntityException({
      message: 'Pilih alamat pengiriman terlebih dahulu.',
      fieldErrors: { addressId: 'Alamat wajib dipilih' },
    });
  }

  /**
   * Validasi pilihan varian produk dan hitung tambahan harganya.
   * Mengikuti `DetailPesanan.varian` dan perhitungan harga di server.
   */
  private resolvePilihan(
    produk: Produk,
    selected: { groupId: string; valueId: string }[] | undefined,
  ): { options: SelectedOption[]; priceDelta: number } {
    const chosenList = selected ?? [];
    const groups = produk.optionGroups ?? [];

    for (const chosen of chosenList) {
      if (!groups.some((group) => group.id === chosen.groupId)) {
        throw new UnprocessableEntityException({
          message: `Pilihan opsi tidak valid untuk ${produk.name}.`,
          fieldErrors: { items: 'Pilihan opsi tidak valid.' },
        });
      }
    }

    const options: SelectedOption[] = [];
    let priceDelta = 0;
    for (const group of groups) {
      const chosen = chosenList.find((option) => option.groupId === group.id);
      if (!chosen) {
        if (group.required) {
          throw new UnprocessableEntityException({
            message: `Pilihan ${group.label} wajib diisi untuk ${produk.name}.`,
            fieldErrors: { items: `Pilihan ${group.label} wajib diisi.` },
          });
        }
        continue;
      }
      const value = group.values.find((option) => option.id === chosen.valueId);
      if (!value) {
        throw new UnprocessableEntityException({
          message: `Pilihan ${group.label} tidak valid untuk ${produk.name}.`,
          fieldErrors: { items: `Pilihan ${group.label} tidak valid.` },
        });
      }
      priceDelta += value.priceDelta;
      options.push({
        groupId: group.id,
        groupLabel: group.label,
        valueId: value.id,
        label: value.label,
        priceDelta: value.priceDelta,
      });
    }
    return { options, priceDelta };
  }

  private sameSelection(a: SelectedOption[], b: SelectedOption[]): boolean {
    if (a.length !== b.length) return false;
    const signature = (list: SelectedOption[]) =>
      list
        .map((option) => `${option.groupId}:${option.valueId}`)
        .sort()
        .join('|');
    return signature(a) === signature(b);
  }

  private async getOrCreateKeranjang(userId: string): Promise<Keranjang> {
    let keranjang = await this.keranjangRepo.findOne({ where: { userId } });
    if (!keranjang) {
      const now = new Date();
      keranjang = await this.keranjangRepo.save(
        this.keranjangRepo.create({
          id: newId('krj'),
          userId,
          createdAt: now,
          updatedAt: now,
        }),
      );
    }
    return keranjang;
  }

  private async loadItems(keranjangId: string): Promise<ItemKeranjang[]> {
    return this.itemRepo.find({
      where: { keranjangId },
      order: { createdAt: 'ASC' },
    });
  }

  private async loadDetailsByOrder(
    pesananIds: string[],
  ): Promise<Map<string, DetailPesanan[]>> {
    const result = new Map<string, DetailPesanan[]>();
    if (pesananIds.length === 0) return result;
    const rows = await this.detailRepo.find({
      where: { pesananId: In(pesananIds) },
      order: { id: 'ASC' },
    });
    for (const row of rows) {
      const list = result.get(row.pesananId) ?? [];
      list.push(row);
      result.set(row.pesananId, list);
    }
    return result;
  }

  private async loadPengirimanByOrder(
    pesananIds: string[],
  ): Promise<Map<string, Pengiriman>> {
    const result = new Map<string, Pengiriman>();
    if (pesananIds.length === 0) return result;
    const rows = await this.pengirimanRepo.find({
      where: { pesananId: In(pesananIds) },
      order: { createdAt: 'ASC' },
    });
    for (const row of rows) {
      result.set(row.pesananId, row);
    }
    return result;
  }

  private async loadPengiriman(pesananId: string): Promise<Pengiriman | null> {
    return this.pengirimanRepo.findOne({ where: { pesananId } });
  }

  private buildTimeline(stage: TimelineStage, cancelReason?: string | null): OrderTimelineStep[] {
    if (stage === 'dibatalkan') {
      const reason = cancelReason?.trim();
      return [
        {
          title: 'Dibatalkan',
          description: reason ? `Pesanan dibatalkan oleh penjual: ${reason}` : 'Pesanan dibatalkan',
          state: 'done',
        },
      ];
    }
    return [
      {
        title: 'Pesanan dibuat',
        description: 'Menunggu konfirmasi dari penjual',
        state: stage === 'dibuat' ? 'active' : 'done',
      },
      {
        title: 'Pesanan dikonfirmasi',
        description: 'Pesanan sudah dikonfirmasi oleh penjual',
        state: stage === 'dibuat' ? 'upcoming' : 'done',
      },
      {
        title: 'Sedang disiapkan oleh UMKM',
        description: 'Penjual sedang menyiapkan pesananmu',
        state:
          stage === 'dibuat'
            ? 'upcoming'
            : stage === 'dikonfirmasi'
              ? 'active'
              : 'done',
      },
      {
        title: 'Dalam pengiriman',
        description: 'Kurir sedang menuju lokasimu',
        state: stage === 'dikirim' ? 'active' : stage === 'selesai' ? 'done' : 'upcoming',
      },
      {
        title: 'Tiba di tujuan',
        description: 'Pesanan telah diterima',
        state: stage === 'selesai' ? 'done' : 'upcoming',
      },
    ];
  }

  private setTimeline(pesanan: Pesanan, stage: TimelineStage): void {
    pesanan.timeline = this.buildTimeline(stage, pesanan.cancelReason);
  }

  private async generateOrderCode(): Promise<string> {
    const count = await this.pesananRepo.count();
    let codeNumber = 9900 + count + 1;
    while ((await this.pesananRepo.count({ where: { code: `#NB-${codeNumber}` } })) > 0) {
      codeNumber += 1;
    }
    return `#NB-${codeNumber}`;
  }

  private parseEstimasiTiba(value: unknown, fallback?: Date | null): Date {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return new Date(Date.now() + value * 60000);
    }
    if (typeof value === 'string' && value.trim()) {
      const numeric = Number(value);
      if (Number.isFinite(numeric)) {
        return new Date(Date.now() + numeric * 60000);
      }
      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return fallback ?? new Date(Date.now() + 30 * 60000);
  }

  private parseKurir(value: unknown): Courier | null {
    if (value === null || value === undefined) return null;
    if (typeof value === 'string') {
      const name = value.trim();
      if (!name) return null;
      return { name, vehicle: 'Motor', plate: '-', rating: 5, deliveries: 0 };
    }
    if (typeof value === 'object') {
      const raw = value as Record<string, unknown>;
      const name = typeof raw.name === 'string' ? raw.name.trim() : '';
      if (!name) return null;
      return {
        name,
        vehicle: typeof raw.vehicle === 'string' && raw.vehicle ? raw.vehicle : 'Motor',
        plate: typeof raw.plate === 'string' && raw.plate ? raw.plate : '-',
        rating: typeof raw.rating === 'number' ? raw.rating : 5,
        deliveries: typeof raw.deliveries === 'number' ? raw.deliveries : 0,
        ...(typeof raw.phone === 'string' && raw.phone ? { phone: raw.phone } : {}),
      };
    }
    return null;
  }

  private formatEta(estimasi: Date): string {
    const minutes = Math.max(1, Math.round((estimasi.getTime() - Date.now()) / 60000));
    if (minutes <= 1) return 'Segera tiba';
    return `${minutes} Menit lagi`;
  }

  private buatPengiriman(
    pesanan: Pesanan,
    overrides: Partial<Pengiriman> = {},
  ): Pengiriman {
    const now = new Date();
    return this.pengirimanRepo.create({
      id: newId('ship'),
      pesananId: pesanan.id,
      alamatTujuan:
        overrides.alamatTujuan ??
        (pesanan.address ? this.formatAddress(pesanan.address) : 'Ambil di toko'),
      status: overrides.status ?? 'disiapkan',
      estimasiTiba: overrides.estimasiTiba ?? new Date(now.getTime() + 30 * 60000),
      kurir: overrides.kurir ?? pesanan.courier ?? null,
      catatan: overrides.catatan ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  private async requireOwnerToko(userId: string): Promise<Toko> {
    const store = await this.storeRepo.findOne({ where: { ownerUserId: userId } });
    if (!store || !store.umkmId) {
      throw new NotFoundException('Profil toko belum dibuat.');
    }
    const toko = await this.tokoRepo.findOne({ where: { id: store.umkmId } });
    if (!toko) throw new NotFoundException('Toko tidak ditemukan.');
    return toko;
  }

  private async notifyOwnerToko(
    toko: Toko,
    payload: { judul: string; isi: string; aksiLabel?: string; aksiHref?: string; ikon?: string },
  ): Promise<void> {
    if (!toko.ownerUserId) return;
    await this.notifikasiService.kirim({
      userId: toko.ownerUserId,
      kategori: 'pesanan',
      ...payload,
    });
  }

  // ── KN-05: Keranjang ──────────────────────────────────────────────────────

  async tampilkanKeranjang(userId: string): Promise<KeranjangResponse> {
    const keranjang = await this.keranjangRepo.findOne({ where: { userId } });
    if (!keranjang) {
      return { id: null, items: [], itemCount: 0, subtotal: 0 };
    }
    const items = await this.loadItems(keranjang.id);
    return toKeranjangResponse(keranjang, items);
  }

  /** `PesananController.tambahKeKeranjang(data)` pada Gambar 67. */
  async tambahKeKeranjang(
    userId: string,
    dto: TambahKeranjangDto,
  ): Promise<KeranjangResponse> {
    const produk = await this.produkRepo.findOne({
      where: { id: dto.productId, isActive: true },
    });
    if (!produk) throw new NotFoundException('Produk tidak ditemukan.');
    const toko = await this.tokoRepo.findOne({ where: { id: produk.umkmId } });
    if (!toko) throw new NotFoundException('UMKM tidak ditemukan.');

    const { options } = this.resolvePilihan(produk, dto.selectedOptions);
    const quantity = dto.quantity ?? 1;
    if (produk.stock < quantity) {
      throw new UnprocessableEntityException({
        message: `Stok ${produk.name} tidak mencukupi.`,
        fieldErrors: { quantity: 'Stok tidak mencukupi.' },
      });
    }

    const keranjang = await this.getOrCreateKeranjang(userId);
    const items = await this.loadItems(keranjang.id);
    const notes = dto.notes?.trim() || null;
    const existing = items.find(
      (item) =>
        item.productId === produk.id &&
        (item.notes ?? null) === notes &&
        this.sameSelection(item.selectedOptions ?? [], options),
    );

    if (existing) {
      const nextQuantity = existing.quantity + quantity;
      if (nextQuantity > 99) {
        throw new UnprocessableEntityException('Jumlah produk maksimal 99.');
      }
      if (produk.stock < nextQuantity) {
        throw new UnprocessableEntityException({
          message: `Stok ${produk.name} tidak mencukupi.`,
          fieldErrors: { quantity: 'Stok tidak mencukupi.' },
        });
      }
      existing.quantity = nextQuantity;
      existing.basePrice = produk.price;
      existing.name = produk.name;
      existing.umkmName = toko.name;
      existing.imageIcon = produk.imageIcon;
      existing.accent = produk.accent;
      await this.itemRepo.save(existing);
    } else {
      const item = this.itemRepo.create({
        id: newId('cart'),
        keranjangId: keranjang.id,
        productId: produk.id,
        umkmId: toko.id,
        umkmName: toko.name,
        name: produk.name,
        basePrice: produk.price,
        quantity,
        selectedOptions: options,
        notes,
        imageIcon: produk.imageIcon,
        accent: produk.accent,
        createdAt: new Date(),
      });
      await this.itemRepo.save(item);
    }

    keranjang.tambahProduk();
    await this.keranjangRepo.save(keranjang);
    const updated = await this.loadItems(keranjang.id);
    return toKeranjangResponse(keranjang, updated);
  }

  async ubahItemKeranjang(
    userId: string,
    itemId: string,
    dto: UbahItemKeranjangDto,
  ): Promise<KeranjangResponse> {
    const keranjang = await this.keranjangRepo.findOne({ where: { userId } });
    if (!keranjang) throw new NotFoundException('Item keranjang tidak ditemukan.');
    const item = await this.itemRepo.findOne({
      where: { id: itemId, keranjangId: keranjang.id },
    });
    if (!item) throw new NotFoundException('Item keranjang tidak ditemukan.');

    if (dto.quantity !== undefined && dto.quantity <= 0) {
      await this.itemRepo.delete({ id: item.id });
    } else {
      if (dto.quantity !== undefined) {
        const produk = await this.produkRepo.findOne({ where: { id: item.productId } });
        if (produk && produk.stock < dto.quantity) {
          throw new UnprocessableEntityException({
            message: `Stok ${produk.name} tidak mencukupi.`,
            fieldErrors: { quantity: 'Stok tidak mencukupi.' },
          });
        }
        item.quantity = dto.quantity;
      }
      if (dto.notes !== undefined) item.notes = dto.notes.trim() || null;
      await this.itemRepo.save(item);
    }

    keranjang.tambahProduk();
    await this.keranjangRepo.save(keranjang);
    const updated = await this.loadItems(keranjang.id);
    return toKeranjangResponse(keranjang, updated);
  }

  async hapusItemKeranjang(userId: string, itemId: string): Promise<KeranjangResponse> {
    const keranjang = await this.keranjangRepo.findOne({ where: { userId } });
    if (!keranjang) throw new NotFoundException('Item keranjang tidak ditemukan.');
    const item = await this.itemRepo.findOne({
      where: { id: itemId, keranjangId: keranjang.id },
    });
    if (!item) throw new NotFoundException('Item keranjang tidak ditemukan.');
    await this.itemRepo.delete({ id: item.id });
    keranjang.tambahProduk();
    await this.keranjangRepo.save(keranjang);
    const updated = await this.loadItems(keranjang.id);
    return toKeranjangResponse(keranjang, updated);
  }

  async kosongkanKeranjang(userId: string): Promise<KeranjangResponse> {
    const keranjang = await this.keranjangRepo.findOne({ where: { userId } });
    if (keranjang) {
      await this.itemRepo.delete({ keranjangId: keranjang.id });
      keranjang.tambahProduk();
      await this.keranjangRepo.save(keranjang);
    }
    return { id: keranjang?.id ?? null, items: [], itemCount: 0, subtotal: 0 };
  }

  /** `PesananController.tampilkanCheckout()` pada Gambar 67. */
  async tampilkanCheckout(
    userId: string,
    query: CheckoutQueryDto = {},
  ): Promise<CheckoutSummaryResponse> {
    const keranjang = await this.keranjangRepo.findOne({ where: { userId } });
    const items = keranjang ? await this.loadItems(keranjang.id) : [];
    if (items.length === 0) {
      throw new UnprocessableEntityException('Keranjang masih kosong.');
    }

    const mapped = items.map((item) => toItemKeranjangResponse(item));
    const subtotal = keranjang ? keranjang.hitungTotal(items) : 0;
    const deliveryMethod: DeliveryMethodId = query.deliveryMethod ?? 'delivery';
    const deliveryMethods = await this.deliveryMethodRepo.find({
      order: { sortOrder: 'ASC' },
    });
    const selectedDelivery = deliveryMethods.find((method) => method.id === deliveryMethod);
    if (!selectedDelivery) {
      throw new UnprocessableEntityException('Metode pengiriman tidak valid.');
    }
    const shipping = deliveryMethod === 'delivery' ? selectedDelivery.fee : 0;
    const discount = subtotal >= 20000 ? 5000 : 0;

    const addresses = await this.addressRepo.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
    const alamat = query.addressId
      ? addresses.find((address) => address.id === query.addressId)
      : addresses.find((address) => address.isPrimary) ?? addresses[0];

    const paymentMethods = await this.paymentMethodRepo.find({
      order: { sortOrder: 'ASC' },
    });

    return {
      items: mapped,
      subtotal,
      shipping,
      discount,
      total: subtotal + shipping - discount,
      alamat: alamat ? this.toAddressSnapshot(alamat) : null,
      deliveryMethod,
      metodePengiriman: deliveryMethods.map((method) => ({
        id: method.id,
        label: method.label,
        description: method.description,
        icon: method.icon,
        fee: method.fee,
      })),
      metodePembayaran: paymentMethods.map((method) => ({
        id: method.id,
        label: method.label,
        description: method.description,
        icon: method.icon,
      })),
    };
  }

  // ── KN-06: Checkout dan Pembayaran ────────────────────────────────────────

  /**
   * `PesananController.prosesPesanan(metode)` pada Gambar 67:
   * Keranjang.hitungTotal -> Pembayaran <<create>> -> prosesPembayaran ->
   * [alt gagal: Pembayaran <<destroy>>] -> Pesanan <<create>> -> loop DetailPesanan <<create>>.
   */
  async prosesPesanan(userId: string, dto: CreatePesananDto): Promise<PesananResponse> {
    const user = await this.usersService.findById(userId);

    let rawItems: ItemPesananInput[];
    let fromCart = false;
    if (dto.items && dto.items.length > 0) {
      rawItems = dto.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        selectedOptions: item.selectedOptions,
        notes: item.notes,
      }));
    } else {
      const keranjang = await this.keranjangRepo.findOne({ where: { userId } });
      const cartItems = keranjang ? await this.loadItems(keranjang.id) : [];
      if (cartItems.length === 0) {
        throw new UnprocessableEntityException({
          message: 'Keranjang masih kosong.',
          fieldErrors: { items: 'Keranjang masih kosong.' },
        });
      }
      rawItems = cartItems.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        selectedOptions: (item.selectedOptions ?? []).map((option) => ({
          groupId: option.groupId,
          valueId: option.valueId,
        })),
        notes: item.notes ?? undefined,
      }));
      fromCart = true;
    }

    const productIds = [...new Set(rawItems.map((item) => item.productId))];
    const products = await this.produkRepo.find({ where: { id: In(productIds) } });
    const productById = new Map(products.map((produk) => [produk.id, produk]));

    const umkmIds = [...new Set(products.map((produk) => produk.umkmId))];
    const tokos =
      umkmIds.length > 0
        ? await this.tokoRepo.find({ where: { id: In(umkmIds) } })
        : [];
    const tokoById = new Map(tokos.map((toko) => [toko.id, toko]));

    let address: Address | null = null;
    if (dto.deliveryMethod === 'delivery') {
      if (dto.addressId) {
        address = await this.addressRepo.findOne({
          where: { id: dto.addressId, userId },
        });
      } else {
        const addresses = await this.addressRepo.find({
          where: { userId },
          order: { createdAt: 'ASC' },
        });
        address = addresses.find((row) => row.isPrimary) ?? addresses[0] ?? null;
      }
      if (!address) throw this.addressRequired();
    }

    const deliveryMethod = await this.deliveryMethodRepo.findOne({
      where: { id: dto.deliveryMethod },
    });
    if (!deliveryMethod) {
      throw new UnprocessableEntityException({
        message: 'Metode pengiriman tidak valid.',
        fieldErrors: { deliveryMethod: 'Metode pengiriman tidak valid.' },
      });
    }
    const paymentMethod = await this.paymentMethodRepo.findOne({
      where: { id: dto.paymentMethod },
    });
    if (!paymentMethod) {
      throw new UnprocessableEntityException({
        message: 'Metode pembayaran tidak valid.',
        fieldErrors: { paymentMethod: 'Metode pembayaran tidak valid.' },
      });
    }

    const details: DetailPesanan[] = rawItems.map((item) => {
      const produk = productById.get(item.productId);
      if (!produk || !produk.isActive) {
        throw new UnprocessableEntityException({
          message: `Produk tidak ditemukan: ${item.productId}.`,
          fieldErrors: { items: 'Produk tidak ditemukan.' },
        });
      }
      const { options, priceDelta } = this.resolvePilihan(produk, item.selectedOptions);
      const toko = tokoById.get(produk.umkmId);
      const quantity = Math.max(1, Math.trunc(item.quantity));
      if (produk.stock < quantity) {
        throw new UnprocessableEntityException({
          message: `Stok ${produk.name} tidak mencukupi.`,
          fieldErrors: { items: `Stok ${produk.name} tidak mencukupi.` },
        });
      }
      const detail = new DetailPesanan();
      detail.id = newId('det');
      detail.pesananId = '';
      detail.productId = produk.id;
      detail.umkmId = produk.umkmId;
      detail.name = produk.getNama();
      detail.umkmName = toko?.getNama() ?? 'UMKM';
      detail.umkmPhone = toko?.phone ?? null;
      detail.quantity = quantity;
      detail.unitPrice = produk.getHarga() + priceDelta;
      detail.selectedOptions = options;
      detail.notes = item.notes?.trim() || null;
      detail.imageIcon = produk.imageIcon;
      return detail;
    });

    const subtotal = details.reduce((sum, detail) => sum + detail.hitungSubtotal(), 0);
    const shipping = dto.deliveryMethod === 'delivery' ? deliveryMethod.fee : 0;
    const discount = subtotal >= 20000 ? 5000 : 0;
    const total = subtotal + shipping - discount;

    const now = new Date();
    const pembayaran = this.pembayaranRepo.create({
      id: newId('pay'),
      pesananId: null,
      metode: dto.paymentMethod,
      status: 'menunggu',
      jumlah: total,
      createdAt: now,
      paidAt: null,
    });
    const berhasil = pembayaran.prosesPembayaran(total) && !dto.simulatePaymentFailure;
    if (!berhasil || !pembayaran.periksa()) {
      // Alt [pembayaran gagal]: Pembayaran di-destroy, pesanan tidak dibuat.
      pembayaran.status = 'gagal';
      throw new HttpException(
        {
          message: 'Pembayaran gagal. Silakan coba metode pembayaran lain.',
          fieldErrors: { paymentMethod: 'Pembayaran gagal. Coba metode pembayaran lain.' },
        },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }

    const code = await this.generateOrderCode();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate(),
    ).padStart(2, '0')}`;
    const orderCount = await this.pesananRepo.count();

    const pesanan = this.pesananRepo.create({
      id: newId('ord'),
      userId,
      code,
      invoiceNo: `INV/${datePart}/${String(orderCount + 1).padStart(3, '0')}`,
      status: 'diproses',
      statusLabel: 'MENUNGGU KONFIRMASI',
      subtotal,
      shipping,
      discount,
      total,
      paymentMethod: dto.paymentMethod,
      deliveryMethod: dto.deliveryMethod,
      address: address ? this.toAddressSnapshot(address) : null,
      createdAt: now,
      etaText:
        dto.deliveryMethod === 'delivery'
          ? '15 - 20 Menit lagi'
          : 'Siap diambil 10 Menit lagi',
      timeline: this.buildTimeline('dibuat'),
      courier: null,
      confirmedAt: null,
      source: 'aplikasi',
      paymentStatus: 'berhasil',
      reviewed: false,
      customerName: user.name,
      customerPhone: user.phone,
      notes: null,
    });
    await this.pesananRepo.save(pesanan);

    for (const detail of details) detail.pesananId = pesanan.id;
    await this.detailRepo.save(details);

    pembayaran.pesananId = pesanan.id;
    await this.pembayaranRepo.save(pembayaran);

    if (fromCart) {
      const keranjang = await this.keranjangRepo.findOne({ where: { userId } });
      if (keranjang) await this.itemRepo.delete({ keranjangId: keranjang.id });
    }

    await this.notifikasiService.kirim({
      userId,
      kategori: 'pesanan',
      judul: 'Pesanan Dibuat',
      isi: `Pesanan ${pesanan.code} berhasil dibuat dan menunggu konfirmasi penjual.`,
      aksiLabel: 'Lacak Pesanan',
      aksiHref: `/pesanan/${pesanan.id}/lacak`,
      ikon: 'shopping_bag',
    });
    for (const toko of tokos) {
      await this.notifyOwnerToko(toko, {
        judul: 'Pesanan Masuk',
        isi: `Pesanan ${pesanan.code} dari ${user.name} menunggu konfirmasi.`,
        aksiLabel: 'Konfirmasi Pesanan',
        aksiHref: '/pesanan-wa',
        ikon: 'receipt_long',
      });
    }

    return toPesananResponse(pesanan, details, null);
  }

  // ── KN-07: Melacak Pesanan ────────────────────────────────────────────────

  /** `PesananController.lacakPesanan(idPesanan)` pada Gambar 67. */
  async lacakPesanan(userId: string, id: string): Promise<LacakPesananResponse> {
    const pesanan = await this.pesananRepo.findOne({ where: { id, userId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    const pengiriman = await this.loadPengiriman(pesanan.id);
    const status = pesanan.getStatus();

    return {
      pesanan: toPesananResponse(pesanan, details, pengiriman),
      pengiriman: pengiriman ? toPengirimanResponse(pengiriman) : null,
      status: status.status,
      statusLabel: status.statusLabel,
      estimasiTiba: pengiriman?.estimasiTiba
        ? new Date(pengiriman.estimasiTiba).toISOString()
        : status.estimasiTiba,
      timeline: pesanan.timeline ?? [],
      kurir: pesanan.courier ?? pengiriman?.kurir ?? null,
    };
  }

  // ── KN-08: Riwayat Pesanan ────────────────────────────────────────────────

  async daftarPesanan(
    userId: string,
    query: ListPesananQueryDto,
  ): Promise<Paginated<PesananResponse>> {
    const rows = await this.pesananRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });

    let filtered = rows;
    if (query.status === 'aktif') {
      filtered = rows.filter(
        (pesanan) => pesanan.status === 'diproses' || pesanan.status === 'dikirim',
      );
    } else if (query.status === 'selesai') {
      filtered = rows.filter((pesanan) => pesanan.status === 'selesai');
    } else if (query.status === 'dibatalkan') {
      filtered = rows.filter((pesanan) => pesanan.status === 'dibatalkan');
    }

    const page = paginate(filtered, query.page, query.pageSize);
    const ids = page.items.map((pesanan) => pesanan.id);
    const detailsByOrder = await this.loadDetailsByOrder(ids);
    const pengirimanByOrder = await this.loadPengirimanByOrder(ids);
    return {
      ...page,
      items: page.items.map((pesanan) =>
        toPesananResponse(
          pesanan,
          detailsByOrder.get(pesanan.id) ?? [],
          pengirimanByOrder.get(pesanan.id) ?? null,
        ),
      ),
    };
  }

  async detailPesanan(userId: string, id: string): Promise<PesananResponse> {
    const pesanan = await this.pesananRepo.findOne({ where: { id, userId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    const pengiriman = await this.loadPengiriman(pesanan.id);
    return toPesananResponse(pesanan, details, pengiriman);
  }

  async batalkanPesanan(userId: string, id: string): Promise<PesananResponse> {
    const pesanan = await this.pesananRepo.findOne({ where: { id, userId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    if (pesanan.status !== 'diproses') {
      throw new ConflictException('Pesanan tidak dapat dibatalkan pada tahap ini.');
    }

    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    if (pesanan.confirmedAt) {
      for (const detail of details) {
        const produk = await this.produkRepo.findOne({ where: { id: detail.productId } });
        if (produk) {
          produk.tambahStok(detail.quantity);
          await this.produkRepo.save(produk);
        }
      }
    }

    pesanan.ubahStatus('dibatalkan', 'DIBATALKAN');
    this.setTimeline(pesanan, 'dibatalkan');
    await this.pesananRepo.save(pesanan);

    const pengiriman = await this.loadPengiriman(pesanan.id);
    if (pengiriman) {
      pengiriman.perbaruiStatus('dibatalkan');
      await this.pengirimanRepo.save(pengiriman);
    }

    await this.notifikasiService.kirim({
      userId,
      kategori: 'pesanan',
      judul: 'Pesanan Dibatalkan',
      isi: `Pesanan ${pesanan.code} telah dibatalkan.`,
      aksiLabel: 'Lihat Pesanan',
      aksiHref: '/pesanan',
      ikon: 'cancel',
    });
    const umkmIds = [...new Set(details.map((detail) => detail.umkmId))];
    if (umkmIds.length > 0) {
      const tokos = await this.tokoRepo.find({ where: { id: In(umkmIds) } });
      for (const toko of tokos) {
        await this.notifyOwnerToko(toko, {
          judul: 'Pesanan Dibatalkan',
          isi: `Pesanan ${pesanan.code} dibatalkan oleh konsumen.`,
          aksiLabel: 'Lihat Pesanan',
          aksiHref: '/pesanan-wa',
          ikon: 'cancel',
        });
      }
    }

    return toPesananResponse(pesanan, details, pengiriman);
  }

  /** Alt [Pesan Ulang] pada KN-08: isi keranjang dengan item pesanan sebelumnya. */
  async pesanUlang(userId: string, id: string): Promise<PesanUlangResponse> {
    const pesanan = await this.pesananRepo.findOne({ where: { id, userId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    if (details.length === 0) throw new ConflictException('Pesanan tidak memiliki item.');

    let ditambahkan = 0;
    for (const detail of details) {
      const produk = await this.produkRepo.findOne({
        where: { id: detail.productId, isActive: true },
      });
      if (!produk) continue;
      try {
        await this.tambahKeKeranjang(userId, {
          productId: detail.productId,
          quantity: detail.quantity,
          selectedOptions: (detail.selectedOptions ?? []).map((option) => ({
            groupId: option.groupId,
            valueId: option.valueId,
          })),
          notes: detail.notes ?? undefined,
        });
        ditambahkan += 1;
      } catch {
        // Produk yang sudah tidak tersedia / stok habis dilewati.
      }
    }
    if (ditambahkan === 0) {
      throw new ConflictException('Produk pada pesanan sebelumnya sudah tidak tersedia.');
    }

    return {
      keranjang: await this.tampilkanKeranjang(userId),
      checkout: await this.tampilkanCheckout(userId, {}),
    };
  }

  // ── KN-09: Rating dan Ulasan ──────────────────────────────────────────────

  /** `PesananController.beriUlasan(data)` pada Gambar 67. */
  async beriUlasan(
    userId: string,
    pesananId: string,
    dto: BeriUlasanDto,
  ): Promise<UlasanResponse> {
    const pesanan = await this.pesananRepo.findOne({ where: { id: pesananId, userId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    if (pesanan.status !== 'selesai') {
      throw new ConflictException('Ulasan hanya dapat diberikan setelah pesanan diterima.');
    }
    if (pesanan.reviewed) {
      throw new ConflictException('Pesanan ini sudah diberi ulasan.');
    }

    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    const umkmId = dto.umkmId ?? details[0]?.umkmId;
    if (!umkmId || !details.some((detail) => detail.umkmId === umkmId)) {
      throw new UnprocessableEntityException('UMKM tidak ditemukan pada pesanan ini.');
    }
    const body = (dto.body ?? dto.isi ?? '').trim();
    if (body.length < 3) {
      throw new UnprocessableEntityException({
        message: 'Tulis ulasan minimal 3 karakter.',
        fieldErrors: { body: 'Tulis ulasan minimal 3 karakter.' },
      });
    }

    const toko = await this.tokoRepo.findOne({ where: { id: umkmId } });
    if (!toko) throw new NotFoundException('UMKM tidak ditemukan.');
    const user = await this.usersService.findById(userId);

    const existingCount = await this.ulasanRepo.count({ where: { umkmId } });
    const palette = ['#bfdbfe', '#ddd6fe', '#fde68a', '#bbf7d0', '#fecaca'];
    const ulasan = this.ulasanRepo.create({
      id: newId('rev'),
      umkmId,
      pesananId: pesanan.id,
      userId,
      authorName: user.name,
      authorColor: palette[existingCount % palette.length],
      rating: dto.rating,
      timeAgo: 'Baru saja',
      body,
      createdAt: new Date(),
    });
    ulasan.kirim();
    await this.ulasanRepo.save(ulasan);

    const previousCount = toko.reviewCount;
    const nextCount = previousCount + 1;
    toko.rating =
      Math.round(((toko.rating * previousCount + dto.rating) / nextCount) * 10) / 10;
    toko.reviewCount = nextCount;
    await this.tokoRepo.save(toko);

    pesanan.reviewed = true;
    await this.pesananRepo.save(pesanan);

    await this.notifyOwnerToko(toko, {
      judul: 'Ulasan Baru',
      isi: `${user.name} memberi rating ${dto.rating} untuk ${toko.name}: "${body}"`,
      aksiLabel: 'Lihat Feedback',
      aksiHref: '/feedback',
      ikon: 'star',
    });

    return toUlasanResponse(ulasan);
  }

  /** Route lama `POST /umkm/:umkmId/reviews` (dipakai halaman Pesanan Saya). */
  async beriUlasanUntukUmkm(
    userId: string,
    umkmId: string,
    dto: BeriUlasanDto,
  ): Promise<UlasanResponse> {
    const detailRows = await this.detailRepo.find({ where: { umkmId } });
    const orderIds = [...new Set(detailRows.map((detail) => detail.pesananId))];
    const orders =
      orderIds.length > 0
        ? await this.pesananRepo.find({
            where: { id: In(orderIds), userId, status: 'selesai' },
            order: { createdAt: 'DESC' },
          })
        : [];
    if (orders.length === 0) {
      throw new ConflictException('Ulasan hanya dapat diberikan setelah pesanan diterima.');
    }
    const pesanan = orders.find((order) => !order.reviewed);
    if (!pesanan) {
      throw new ConflictException('Pesanan ini sudah diberi ulasan.');
    }
    return this.beriUlasan(userId, pesanan.id, {
      rating: dto.rating,
      body: dto.body,
      isi: dto.isi,
      umkmId,
    });
  }

  // ── KN-10: Melaporkan Masalah Pesanan ─────────────────────────────────────

  /** `PesananController.laporkanMasalah(data)` pada Gambar 67. */
  async laporkanMasalah(
    userId: string,
    pesananId: string,
    dto: LaporkanMasalahDto,
  ): Promise<LaporanMasalahResponse> {
    const pesanan = await this.pesananRepo.findOne({ where: { id: pesananId, userId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    if (pesanan.status === 'dibatalkan') {
      throw new ConflictException('Pesanan yang dibatalkan tidak dapat dilaporkan.');
    }

    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    const umkmId = dto.umkmId ?? details[0]?.umkmId;
    if (!umkmId || !details.some((detail) => detail.umkmId === umkmId)) {
      throw new UnprocessableEntityException('UMKM tidak ditemukan pada pesanan ini.');
    }

    const laporan = this.laporanRepo.create({
      id: newId('lap'),
      pesananId: pesanan.id,
      userId,
      umkmId,
      uraian: dto.uraian.trim(),
      status: 'diproses',
      solusi: null,
      createdAt: new Date(),
      processedAt: null,
    });
    // Laporan masuk berstatus diproses; solusi diisi Pemilik UMKM lewat
    // PATCH /owner/laporan/:id/proses agar konsumen menerima balasan nyata.
    laporan.kirim();
    await this.laporanRepo.save(laporan);

    const toko = await this.tokoRepo.findOne({ where: { id: umkmId } });
    if (toko) {
      await this.notifyOwnerToko(toko, {
        judul: 'Laporan Masalah Baru',
        isi: `Pesanan ${pesanan.code}: ${laporan.uraian}`,
        aksiLabel: 'Lihat Laporan',
        aksiHref: '/feedback',
        ikon: 'report_problem',
      });
    }
    await this.notifikasiService.kirim({
      userId,
      kategori: 'pesanan',
      judul: 'Laporan Diterima',
      isi: `Laporan untuk pesanan ${pesanan.code} telah diterima dan sedang ditinjau penjual.`,
      aksiLabel: 'Lihat Pesanan',
      aksiHref: `/pesanan/${pesanan.id}/lacak`,
      ikon: 'support_agent',
    });

    return toLaporanResponse(laporan);
  }

  async daftarLaporanPesanan(
    userId: string,
    pesananId: string,
  ): Promise<LaporanMasalahResponse[]> {
    const pesanan = await this.pesananRepo.findOne({ where: { id: pesananId, userId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const rows = await this.laporanRepo.find({
      where: { pesananId: pesanan.id },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => toLaporanResponse(row));
  }

  async detailLaporan(userId: string, id: string): Promise<LaporanMasalahResponse> {
    const laporan = await this.laporanRepo.findOne({ where: { id } });
    if (!laporan) throw new NotFoundException('Laporan tidak ditemukan.');
    if (laporan.userId !== userId) {
      const toko = await this.tokoRepo.findOne({ where: { id: laporan.umkmId } });
      if (!toko || toko.ownerUserId !== userId) {
        throw new NotFoundException('Laporan tidak ditemukan.');
      }
    }
    return toLaporanResponse(laporan);
  }

  // ── PU-06: Konfirmasi Pesanan Masuk dan Mengatur Pengiriman ───────────────

  /** `PesananController.listPesananMasuk()` pada Gambar 67. */
  async listPesananMasuk(
    userId: string,
    query: ListPesananMasukQueryDto,
  ): Promise<Paginated<PesananResponse>> {
    const toko = await this.requireOwnerToko(userId);
    const detailRows = await this.detailRepo.find({ where: { umkmId: toko.id } });
    const orderIds = [...new Set(detailRows.map((detail) => detail.pesananId))];
    if (orderIds.length === 0) {
      return paginate([], query.page, query.pageSize);
    }

    let orders = await this.pesananRepo.find({
      where: { id: In(orderIds) },
      order: { createdAt: 'DESC' },
    });
    const filter = query.status ?? 'masuk';
    if (filter === 'masuk') {
      orders = orders.filter(
        (pesanan) => pesanan.confirmedAt === null && pesanan.status === 'diproses',
      );
    } else if (filter !== 'semua') {
      orders = orders.filter((pesanan) => pesanan.status === filter);
    }

    const page = paginate(orders, query.page, query.pageSize);
    const ids = page.items.map((pesanan) => pesanan.id);
    const detailsByOrder = await this.loadDetailsByOrder(ids);
    const pengirimanByOrder = await this.loadPengirimanByOrder(ids);
    return {
      ...page,
      items: page.items.map((pesanan) =>
        toPesananResponse(
          pesanan,
          detailsByOrder.get(pesanan.id) ?? [],
          pengirimanByOrder.get(pesanan.id) ?? null,
        ),
      ),
    };
  }

  /** Detail satu pesanan untuk Pemilik UMKM (hanya pesanan yang memuat tokonya). */
  async detailPesananPemilik(userId: string, id: string): Promise<PesananResponse> {
    const toko = await this.requireOwnerToko(userId);
    const pesanan = await this.pesananRepo.findOne({ where: { id } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    if (!details.some((detail) => detail.umkmId === toko.id)) {
      throw new ForbiddenException('Pesanan ini bukan untuk toko Anda.');
    }
    const pengiriman = await this.loadPengiriman(pesanan.id);
    return toPesananResponse(pesanan, details, pengiriman);
  }

  /**
   * `PesananController.konfirmasiPesanan(idPesanan)` pada Gambar 67:
   * Pesanan.konfirmasi() -> loop item -> Produk.kurangiStok().
   */
  async konfirmasiPesanan(userId: string, id: string): Promise<PesananResponse> {
    const toko = await this.requireOwnerToko(userId);
    const pesanan = await this.pesananRepo.findOne({ where: { id } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');

    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    const ownerDetails = details.filter((detail) => detail.umkmId === toko.id);
    if (ownerDetails.length === 0) {
      throw new ForbiddenException('Pesanan ini bukan untuk toko Anda.');
    }
    if (pesanan.confirmedAt) {
      throw new ConflictException('Pesanan sudah dikonfirmasi.');
    }
    if (pesanan.status !== 'diproses') {
      throw new ConflictException('Pesanan tidak dapat dikonfirmasi pada status ini.');
    }

    for (const detail of ownerDetails) {
      const produk = await this.produkRepo.findOne({ where: { id: detail.productId } });
      if (!produk) {
        throw new NotFoundException(`Produk ${detail.name} tidak ditemukan.`);
      }
      if (produk.stock < detail.quantity) {
        throw new UnprocessableEntityException({
          message: `Stok ${produk.name} tidak mencukupi untuk konfirmasi pesanan.`,
          fieldErrors: { stock: 'Stok tidak mencukupi.' },
        });
      }
      produk.kurangiStok(detail.quantity);
      await this.produkRepo.save(produk);
    }

    pesanan.konfirmasi();
    if (pesanan.paymentStatus === 'menunggu') pesanan.paymentStatus = 'berhasil';
    this.setTimeline(pesanan, 'dikonfirmasi');
    await this.pesananRepo.save(pesanan);

    let pengiriman = await this.loadPengiriman(pesanan.id);
    if (pesanan.deliveryMethod === 'delivery' && !pengiriman) {
      pengiriman = await this.pengirimanRepo.save(
        this.buatPengiriman(pesanan, {
          status: 'disiapkan',
          estimasiTiba: new Date(Date.now() + 30 * 60000),
        }),
      );
    }

    if (pesanan.userId) {
      await this.notifikasiService.kirim({
        userId: pesanan.userId,
        kategori: 'pesanan',
        judul: 'Pesanan Dikonfirmasi',
        isi: `Pesanan ${pesanan.code} telah dikonfirmasi oleh ${toko.name} dan sedang disiapkan.`,
        aksiLabel: 'Lacak Pesanan',
        aksiHref: `/pesanan/${pesanan.id}/lacak`,
        ikon: 'check_circle',
      });
    }

    return toPesananResponse(pesanan, details, pengiriman);
  }

  /** `PesananController.aturPengiriman(data)` pada Gambar 67. */
  async aturPengiriman(
    userId: string,
    id: string,
    dto: AturPengirimanDto,
  ): Promise<PengirimanResponse> {
    const toko = await this.requireOwnerToko(userId);
    const pesanan = await this.pesananRepo.findOne({ where: { id } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    if (!details.some((detail) => detail.umkmId === toko.id)) {
      throw new ForbiddenException('Pesanan ini bukan untuk toko Anda.');
    }
    if (!pesanan.confirmedAt) {
      throw new ConflictException('Konfirmasi pesanan terlebih dahulu sebelum mengatur pengiriman.');
    }

    let pengiriman = await this.loadPengiriman(pesanan.id);
    const estimasiTiba = this.parseEstimasiTiba(dto.estimasiTiba, pengiriman?.estimasiTiba);
    const alamatTujuan =
      dto.alamatTujuan?.trim() ||
      pengiriman?.alamatTujuan ||
      (pesanan.address ? this.formatAddress(pesanan.address) : 'Ambil di toko');
    const kurir =
      dto.kurir !== undefined
        ? this.parseKurir(dto.kurir)
        : pengiriman?.kurir ?? pesanan.courier ?? null;

    if (!pengiriman) {
      pengiriman = this.buatPengiriman(pesanan, {
        alamatTujuan,
        estimasiTiba,
        kurir,
        catatan: dto.catatan?.trim() || null,
        status: pesanan.status === 'dikirim' ? 'dalam_pengiriman' : 'disiapkan',
      });
    } else {
      pengiriman.alamatTujuan = alamatTujuan;
      pengiriman.estimasiTiba = estimasiTiba;
      pengiriman.kurir = kurir;
      if (dto.catatan !== undefined) pengiriman.catatan = dto.catatan.trim() || null;
      pengiriman.updatedAt = new Date();
    }
    await this.pengirimanRepo.save(pengiriman);

    pesanan.courier = kurir;
    pesanan.etaText = this.formatEta(estimasiTiba);
    await this.pesananRepo.save(pesanan);

    if (pesanan.userId) {
      await this.notifikasiService.kirim({
        userId: pesanan.userId,
        kategori: 'pesanan',
        judul: 'Pengiriman Diatur',
        isi: `Pengiriman pesanan ${pesanan.code} telah diatur. Estimasi tiba: ${pesanan.etaText}.`,
        aksiLabel: 'Lacak Pesanan',
        aksiHref: `/pesanan/${pesanan.id}/lacak`,
        ikon: 'local_shipping',
      });
    }

    return toPengirimanResponse(pengiriman);
  }

  // ── PU-07: Memperbarui Status Pesanan ─────────────────────────────────────

  /** `PesananController.ubahStatus(idPesanan, status)` pada Gambar 67. */
  async ubahStatus(
    userId: string,
    id: string,
    dto: UbahStatusPesananDto,
  ): Promise<PesananResponse> {
    const toko = await this.requireOwnerToko(userId);
    const pesanan = await this.pesananRepo.findOne({ where: { id } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    if (!details.some((detail) => detail.umkmId === toko.id)) {
      throw new ForbiddenException('Pesanan ini bukan untuk toko Anda.');
    }
    if (dto.status !== 'dibatalkan' && !pesanan.confirmedAt) {
      throw new ConflictException('Pesanan harus dikonfirmasi terlebih dahulu.');
    }
    if (pesanan.status === 'dibatalkan' || pesanan.status === 'selesai') {
      throw new ConflictException('Status pesanan tidak dapat diubah lagi.');
    }

    if (dto.status === 'dibatalkan') {
      if (pesanan.status === 'dikirim') {
        throw new ConflictException('Pesanan yang sedang dikirim tidak dapat dibatalkan.');
      }
      if (pesanan.confirmedAt) {
        for (const detail of details) {
          const produk = await this.produkRepo.findOne({ where: { id: detail.productId } });
          if (produk) {
            produk.tambahStok(detail.quantity);
            await this.produkRepo.save(produk);
          }
        }
      }
      pesanan.ubahStatus('dibatalkan', dto.statusLabel ?? 'DIBATALKAN');
      pesanan.cancelReason = dto.cancelReason?.trim() || null;
      this.setTimeline(pesanan, 'dibatalkan');
      await this.pesananRepo.save(pesanan);
      const pengiriman = await this.loadPengiriman(pesanan.id);
      if (pengiriman) {
        pengiriman.perbaruiStatus('dibatalkan');
        await this.pengirimanRepo.save(pengiriman);
      }
      if (pesanan.userId) {
        await this.notifikasiService.kirim({
          userId: pesanan.userId,
          kategori: 'pesanan',
          judul: 'Pesanan Dibatalkan',
          isi: `Pesanan ${pesanan.code} dibatalkan oleh penjual.`,
          aksiLabel: 'Lihat Pesanan',
          aksiHref: '/pesanan',
          ikon: 'cancel',
        });
      }
      return toPesananResponse(pesanan, details, pengiriman);
    }

    if (dto.status === 'diproses') {
      pesanan.ubahStatus(
        'diproses',
        dto.statusLabel ?? (pesanan.confirmedAt ? 'DIKONFIRMASI' : 'MENUNGGU KONFIRMASI'),
      );
      this.setTimeline(pesanan, pesanan.confirmedAt ? 'dikonfirmasi' : 'dibuat');
    } else if (dto.status === 'dikirim') {
      pesanan.ubahStatus('dikirim', dto.statusLabel ?? 'DALAM PENGIRIMAN');
      this.setTimeline(pesanan, 'dikirim');
      if (!pesanan.etaText) pesanan.etaText = '10 Menit lagi';
    } else if (dto.status === 'selesai') {
      pesanan.ubahStatus('selesai', dto.statusLabel ?? 'SELESAI');
      this.setTimeline(pesanan, 'selesai');
      pesanan.etaText = 'Sudah tiba di tujuan';
    }

    let pengiriman = await this.loadPengiriman(pesanan.id);
    if (dto.status === 'dikirim' || dto.status === 'selesai') {
      const statusPengiriman: DeliveryStatus =
        dto.status === 'selesai' ? 'terkirim' : 'dalam_pengiriman';
      if (!pengiriman) {
        pengiriman = this.buatPengiriman(pesanan, { status: statusPengiriman });
      } else {
        pengiriman.perbaruiStatus(statusPengiriman);
      }
      await this.pengirimanRepo.save(pengiriman);
    }
    await this.pesananRepo.save(pesanan);

    if (pesanan.userId) {
      const judul =
        dto.status === 'dikirim'
          ? 'Pesanan Dalam Pengiriman'
          : dto.status === 'selesai'
            ? 'Pesanan Selesai'
            : 'Status Pesanan Diperbarui';
      const isi =
        dto.status === 'selesai'
          ? `Pesanan ${pesanan.code} telah sampai tujuan. Berikan rating dan ulasanmu!`
          : `Status pesanan ${pesanan.code} kini: ${pesanan.statusLabel}.`;
      await this.notifikasiService.kirim({
        userId: pesanan.userId,
        kategori: 'pesanan',
        judul,
        isi,
        aksiLabel: dto.status === 'selesai' ? 'Beri Ulasan' : 'Lacak Pesanan',
        aksiHref: dto.status === 'selesai' ? '/pesanan' : `/pesanan/${pesanan.id}/lacak`,
        ikon: dto.status === 'selesai' ? 'check_circle' : 'local_shipping',
      });
    }

    return toPesananResponse(pesanan, details, pengiriman);
  }

  // ── PU-08: Mengantarkan Pesanan kepada Konsumen ───────────────────────────

  /** Memperbarui status pengiriman internal UMKM (PU-08). */
  async perbaruiStatusPengiriman(
    userId: string,
    pengirimanId: string,
    dto: PerbaruiPengirimanDto,
  ): Promise<{ pesanan: PesananResponse; pengiriman: PengirimanResponse }> {
    const toko = await this.requireOwnerToko(userId);
    const pengiriman = await this.pengirimanRepo.findOne({ where: { id: pengirimanId } });
    if (!pengiriman) throw new NotFoundException('Pengiriman tidak ditemukan.');
    const pesanan = await this.pesananRepo.findOne({ where: { id: pengiriman.pesananId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    if (!details.some((detail) => detail.umkmId === toko.id)) {
      throw new ForbiddenException('Pengiriman ini bukan untuk toko Anda.');
    }
    if (!pesanan.confirmedAt) {
      throw new ConflictException('Pesanan harus dikonfirmasi terlebih dahulu.');
    }

    pengiriman.perbaruiStatus(dto.status);
    if (dto.estimasiTiba !== undefined) {
      pengiriman.estimasiTiba = this.parseEstimasiTiba(dto.estimasiTiba, pengiriman.estimasiTiba);
    }
    if (dto.catatan !== undefined) pengiriman.catatan = dto.catatan.trim() || null;

    if (dto.status === 'disiapkan') {
      pesanan.ubahStatus('diproses', 'DISIAPKAN');
      this.setTimeline(pesanan, 'dikonfirmasi');
    } else if (dto.status === 'dalam_pengiriman') {
      pesanan.ubahStatus('dikirim', 'DALAM PENGIRIMAN');
      this.setTimeline(pesanan, 'dikirim');
      if (!pesanan.etaText) pesanan.etaText = '10 Menit lagi';
    } else if (dto.status === 'terkirim') {
      pesanan.ubahStatus('selesai', 'SELESAI');
      this.setTimeline(pesanan, 'selesai');
      pesanan.etaText = 'Sudah tiba di tujuan';
    }
    await this.pengirimanRepo.save(pengiriman);
    await this.pesananRepo.save(pesanan);

    if (pesanan.userId) {
      const judul =
        dto.status === 'terkirim'
          ? 'Pesanan Telah Diantar'
          : dto.status === 'dalam_pengiriman'
            ? 'Pesanan Dalam Pengiriman'
            : 'Pesanan Sedang Disiapkan';
      const isi =
        dto.status === 'terkirim'
          ? `Pesanan ${pesanan.code} telah diantarkan. Jangan lupa beri rating dan ulasan!`
          : `Status pengiriman pesanan ${pesanan.code}: ${pesanan.statusLabel}.`;
      await this.notifikasiService.kirim({
        userId: pesanan.userId,
        kategori: 'pesanan',
        judul,
        isi,
        aksiLabel: dto.status === 'terkirim' ? 'Beri Ulasan' : 'Lacak Pesanan',
        aksiHref: dto.status === 'terkirim' ? '/pesanan' : `/pesanan/${pesanan.id}/lacak`,
        ikon: dto.status === 'terkirim' ? 'check_circle' : 'local_shipping',
      });
    }

    return {
      pesanan: toPesananResponse(pesanan, details, pengiriman),
      pengiriman: toPengirimanResponse(pengiriman),
    };
  }

  /** Alias PU-08 berdasarkan id pesanan (`PATCH /owner/pesanan/:id/antar`). */
  async antarPesanan(
    userId: string,
    pesananId: string,
    dto: PerbaruiPengirimanDto,
  ): Promise<{ pesanan: PesananResponse; pengiriman: PengirimanResponse }> {
    const toko = await this.requireOwnerToko(userId);
    const pesanan = await this.pesananRepo.findOne({ where: { id: pesananId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const details = await this.detailRepo.find({ where: { pesananId: pesanan.id } });
    if (!details.some((detail) => detail.umkmId === toko.id)) {
      throw new ForbiddenException('Pesanan ini bukan untuk toko Anda.');
    }
    if (!pesanan.confirmedAt) {
      throw new ConflictException('Konfirmasi pesanan terlebih dahulu.');
    }
    let pengiriman = await this.loadPengiriman(pesanan.id);
    if (!pengiriman) {
      pengiriman = await this.pengirimanRepo.save(
        this.buatPengiriman(pesanan, { status: 'disiapkan' }),
      );
    }
    return this.perbaruiStatusPengiriman(userId, pengiriman.id, dto);
  }

  // ── Pesanan WhatsApp (PU-06) ──────────────────────────────────────────────

  async buatPesananWhatsapp(
    userId: string,
    dto: PesananWhatsappDto,
  ): Promise<PesananResponse> {
    const toko = await this.requireOwnerToko(userId);
    const productIds = [...new Set(dto.items.map((item) => item.productId))];
    const products = await this.produkRepo.find({ where: { id: In(productIds) } });
    const productById = new Map(products.map((produk) => [produk.id, produk]));

    const details: DetailPesanan[] = dto.items.map((item) => {
      const produk = productById.get(item.productId);
      if (!produk || produk.umkmId !== toko.id || !produk.isActive) {
        throw new UnprocessableEntityException({
          message: `Produk tidak ditemukan di toko Anda: ${item.productId}.`,
          fieldErrors: { items: 'Produk tidak ditemukan.' },
        });
      }
      const quantity = Math.max(1, Math.trunc(item.quantity));
      if (produk.stock < quantity) {
        throw new UnprocessableEntityException({
          message: `Stok ${produk.name} tidak mencukupi.`,
          fieldErrors: { items: `Stok ${produk.name} tidak mencukupi.` },
        });
      }
      const detail = new DetailPesanan();
      detail.id = newId('det');
      detail.pesananId = '';
      detail.productId = produk.id;
      detail.umkmId = produk.umkmId;
      detail.name = produk.getNama();
      detail.umkmName = toko.getNama();
      detail.umkmPhone = toko.phone;
      detail.quantity = quantity;
      detail.unitPrice = produk.getHarga();
      detail.selectedOptions = [];
      detail.notes = item.notes?.trim() || null;
      detail.imageIcon = produk.imageIcon;
      return detail;
    });

    const subtotal = details.reduce((sum, detail) => sum + detail.hitungSubtotal(), 0);
    const deliveryMethodId: DeliveryMethodId = dto.deliveryMethod ?? 'delivery';
    const deliveryMethod = await this.deliveryMethodRepo.findOne({
      where: { id: deliveryMethodId },
    });
    const shipping = deliveryMethodId === 'delivery' ? deliveryMethod?.fee ?? 10000 : 0;
    const discount = subtotal >= 20000 ? 5000 : 0;
    const total = subtotal + shipping - discount;

    const now = new Date();
    const code = await this.generateOrderCode();
    const pesanan = this.pesananRepo.create({
      id: newId('ord'),
      userId: null,
      code,
      invoiceNo: null,
      status: 'diproses',
      statusLabel: 'MENUNGGU KONFIRMASI',
      subtotal,
      shipping,
      discount,
      total,
      paymentMethod: 'cod',
      deliveryMethod: deliveryMethodId,
      address: dto.address?.trim()
        ? {
            id: 'whatsapp',
            label: 'Alamat WhatsApp',
            recipient: dto.customerName.trim(),
            phone: dto.customerPhone.trim(),
            street: dto.address.trim(),
            city: '',
            province: '',
            postalCode: '',
            isPrimary: false,
          }
        : null,
      createdAt: now,
      etaText:
        deliveryMethodId === 'delivery'
          ? '15 - 20 Menit lagi'
          : 'Siap diambil 10 Menit lagi',
      timeline: this.buildTimeline('dibuat'),
      courier: null,
      confirmedAt: null,
      source: 'whatsapp',
      paymentStatus: 'menunggu',
      reviewed: false,
      customerName: dto.customerName.trim(),
      customerPhone: dto.customerPhone.trim(),
      notes: dto.catatan?.trim() || null,
    });
    await this.pesananRepo.save(pesanan);

    for (const detail of details) detail.pesananId = pesanan.id;
    await this.detailRepo.save(details);

    const pembayaran = this.pembayaranRepo.create({
      id: newId('pay'),
      pesananId: pesanan.id,
      metode: 'cod',
      status: 'menunggu',
      jumlah: total,
      createdAt: now,
      paidAt: null,
    });
    await this.pembayaranRepo.save(pembayaran);

    await this.notifikasiService.kirim({
      userId,
      kategori: 'pesanan',
      judul: 'Pesanan WhatsApp Baru',
      isi: `Pesanan ${pesanan.code} dari ${pesanan.customerName} (${pesanan.customerPhone}) menunggu konfirmasi.`,
      aksiLabel: 'Konfirmasi Pesanan',
      aksiHref: '/pesanan-wa',
      ikon: 'receipt_long',
    });

    return toPesananResponse(pesanan, details, null);
  }

  // ── PU-13: Menerima Feedback dari Pelanggan ───────────────────────────────

  /** `AntarmukaKonfirmasiPesanan` menampilkan rating, ulasan, dan laporan konsumen. */
  async terimaFeedback(userId: string): Promise<FeedbackPemilikResponse> {
    const toko = await this.requireOwnerToko(userId);
    const [ulasan, laporan] = await Promise.all([
      this.ulasanRepo.find({ where: { umkmId: toko.id }, order: { createdAt: 'DESC' } }),
      this.laporanRepo.find({ where: { umkmId: toko.id }, order: { createdAt: 'DESC' } }),
    ]);

    return {
      toko: {
        id: toko.id,
        name: toko.name,
        rating: toko.rating,
        reviewCount: toko.reviewCount,
      },
      rating: toko.rating,
      totalUlasan: toko.reviewCount,
      ulasan: ulasan.map((row) => toUlasanResponse(row)),
      laporan: laporan.map((row) => toLaporanResponse(row)),
    };
  }

  async prosesLaporan(
    userId: string,
    laporanId: string,
    solusi: string,
  ): Promise<LaporanMasalahResponse> {
    const toko = await this.requireOwnerToko(userId);
    const laporan = await this.laporanRepo.findOne({ where: { id: laporanId } });
    if (!laporan) throw new NotFoundException('Laporan tidak ditemukan.');
    if (laporan.umkmId !== toko.id) {
      throw new ForbiddenException('Laporan ini bukan untuk toko Anda.');
    }
    const hasil = laporan.proses(solusi);
    await this.laporanRepo.save(laporan);

    if (laporan.userId) {
      await this.notifikasiService.kirim({
        userId: laporan.userId,
        kategori: 'pesanan',
        judul: 'Solusi Laporan',
        isi: `Solusi untuk laporan pesanan Anda: ${hasil}`,
        aksiLabel: 'Lihat Pesanan',
        aksiHref: `/pesanan/${laporan.pesananId}/lacak`,
        ikon: 'support_agent',
      });
    }
    return toLaporanResponse(laporan);
  }

  /** Dipakai endpoint pembayaran (opsional): detail pembayaran milik konsumen. */
  async detailPembayaran(userId: string, pesananId: string) {
    const pesanan = await this.pesananRepo.findOne({ where: { id: pesananId, userId } });
    if (!pesanan) throw new NotFoundException('Pesanan tidak ditemukan.');
    const pembayaran = await this.pembayaranRepo.findOne({ where: { pesananId: pesanan.id } });
    if (!pembayaran) throw new NotFoundException('Pembayaran tidak ditemukan.');
    return toPembayaranResponse(pembayaran);
  }
}
