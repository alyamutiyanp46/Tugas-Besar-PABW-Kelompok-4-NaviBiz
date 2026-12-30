import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Toko } from '../pencarian/entities/toko.entity.js';
import type { User } from '../users/entities/user.entity.js';
import { newId } from '../common/utils/id.js';
import type { UpsertStoreDto } from './dto/upsert-store.dto.js';
import { BusinessCategory } from './entities/business-category.entity.js';
import { Store } from './entities/store.entity.js';

export interface StoreResponse {
  id: number;
  owner_user_id: string;
  umkm_id: string | null;
  store_name: string;
  address: string;
  whatsapp_number: string;
  business_category_id: number;
  business_category_other: string;
  category_name: string;
  setup_step: number;
  setup_status: string;
}

export interface BusinessCategoryResponse {
  id: number;
  name: string;
}

function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return value;
  if (digits.startsWith('62')) return `+${digits}`;
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  return `+62${digits}`;
}

@Injectable()
export class StoreService {
  constructor(
    @InjectRepository(Store) private readonly stores: Repository<Store>,
    @InjectRepository(Toko) private readonly tokos: Repository<Toko>,
    @InjectRepository(BusinessCategory)
    private readonly categories: Repository<BusinessCategory>,
  ) {}

  async listCategories(): Promise<BusinessCategoryResponse[]> {
    const categories = await this.categories.find({ order: { id: 'ASC' } });
    return categories.map((category) => ({ id: category.id, name: category.name }));
  }

  private async toResponse(store: Store): Promise<StoreResponse> {
    const category = await this.categories.findOne({
      where: { id: store.businessCategoryId },
    });
    return {
      id: store.id,
      owner_user_id: store.ownerUserId,
      umkm_id: store.umkmId,
      store_name: store.storeName,
      address: store.address,
      whatsapp_number: store.whatsappNumber,
      business_category_id: store.businessCategoryId,
      business_category_other: store.businessCategoryOther,
      category_name: category?.name ?? '',
      setup_step: store.setupStep,
      setup_status: store.setupStatus,
    };
  }

  findStore(userId: string): Promise<Store | null> {
    return this.stores.findOne({ where: { ownerUserId: userId } });
  }

  async getStore(userId: string): Promise<StoreResponse | null> {
    const store = await this.findStore(userId);
    return store ? this.toResponse(store) : null;
  }

  /** Pastikan toko punya baris Toko di katalog konsumen, lalu kembalikan barisnya. */
  async ensureToko(store: Store, category: BusinessCategory): Promise<Toko> {
    if (store.umkmId) {
      const existing = await this.tokos.findOne({ where: { id: store.umkmId } });
      if (existing) return existing;
    }

    const toko = this.tokos.create({
      id: newId('umkm'),
      name: store.storeName,
      category: category.name,
      rating: 0,
      reviewCount: 0,
      distanceKm: 0,
      area: store.address,
      address: store.address,
      openNow: true,
      hours: '08:00 - 22:00',
      phone: formatPhone(store.whatsappNumber),
      priceRange: '-',
      tags: [],
      description: `Toko ${store.storeName} di NaviBiz.`,
      imageIcon: 'storefront',
      accent: '#2563eb',
      ownerUserId: store.ownerUserId,
    });
    await this.tokos.save(toko);
    store.umkmId = toko.id;
    await this.stores.save(store);
    return toko;
  }

  async ensureTokoForStore(store: Store): Promise<Toko> {
    let category = await this.categories.findOne({
      where: { id: store.businessCategoryId },
    });
    if (!category) category = await this.categories.findOne({ where: {} });
    if (!category) {
      category = await this.categories.save({ id: 5, name: 'Lainnya' });
    }
    return this.ensureToko(store, category);
  }

  private async syncToko(store: Store, category: BusinessCategory): Promise<void> {
    const toko = await this.ensureToko(store, category);
    toko.ubahProfil({
      name: store.storeName,
      category: category.name,
      address: store.address,
      area: store.address,
    });
    toko.aturWhatsApp(formatPhone(store.whatsappNumber));
    await this.tokos.save(toko);
  }

  async upsertStore(userId: string, dto: UpsertStoreDto): Promise<StoreResponse> {
    const storeName = dto.store_name?.trim() ?? '';
    const address = dto.address?.trim() ?? '';
    const whatsapp = dto.whatsapp_number?.trim() ?? '';
    const categoryId = Number(dto.business_category_id);

    const fieldErrors: Record<string, string> = {};
    if (!storeName) fieldErrors.store_name = 'store_name wajib diisi.';
    if (!address) fieldErrors.address = 'address wajib diisi.';
    if (!whatsapp) fieldErrors.whatsapp_number = 'whatsapp_number wajib diisi.';
    if (!Number.isFinite(categoryId) || categoryId <= 0) {
      fieldErrors.business_category_id = 'business_category_id wajib diisi.';
    }
    if (Object.keys(fieldErrors).length > 0) {
      throw new UnprocessableEntityException({
        message: Object.values(fieldErrors)[0],
        fieldErrors,
      });
    }

    const category = await this.categories.findOne({ where: { id: categoryId } });
    if (!category) {
      throw new UnprocessableEntityException({
        message: 'Kategori usaha tidak ditemukan.',
        fieldErrors: { business_category_id: 'Kategori usaha tidak ditemukan.' },
      });
    }

    let store = await this.findStore(userId);
    if (!store) {
      store = this.stores.create({
        ownerUserId: userId,
        umkmId: null,
        storeName,
        address,
        whatsappNumber: whatsapp,
        businessCategoryId: categoryId,
        businessCategoryOther: dto.business_category_other?.trim() ?? '',
        setupStep: Number(dto.setup_step) || 1,
        setupStatus: dto.setup_status?.trim() || 'draft',
        createdAt: new Date(),
      });
    } else {
      store.storeName = storeName;
      store.address = address;
      store.whatsappNumber = whatsapp;
      store.businessCategoryId = categoryId;
      store.businessCategoryOther = dto.business_category_other?.trim() ?? '';
      if (dto.setup_step !== undefined && Number.isFinite(Number(dto.setup_step))) {
        store.setupStep = Number(dto.setup_step);
      }
      if (dto.setup_status?.trim()) store.setupStatus = dto.setup_status.trim();
    }

    store = await this.stores.save(store);
    await this.syncToko(store, category);
    return this.toResponse(store);
  }

  /** Dipakai endpoint transaksi: buat toko default bila pemilik belum mengisi profil toko. */
  async ensureStoreForUser(user: User): Promise<Store> {
    const existing = await this.findStore(user.id);
    if (existing) return existing;

    const category =
      (await this.categories.findOne({ where: { id: 1 } })) ??
      (await this.categories.findOne({ where: {} }));
    const store = await this.stores.save(
      this.stores.create({
        ownerUserId: user.id,
        umkmId: null,
        storeName: `${user.name}'s Store`,
        address: '-',
        whatsappNumber: user.phone,
        businessCategoryId: category?.id ?? 1,
        businessCategoryOther: '',
        setupStep: 1,
        setupStatus: 'draft',
        createdAt: new Date(),
      }),
    );
    if (category) await this.ensureToko(store, category);
    return store;
  }
}
