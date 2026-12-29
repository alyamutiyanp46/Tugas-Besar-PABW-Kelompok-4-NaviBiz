import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  Category,
  Paginated,
  ProdukResponse,
  Promo,
  TokoResponse,
  UlasanResponse,
} from '../common/types.js';
import { paginate } from '../common/utils/pagination.js';
import { Favorite } from '../favorites/entities/favorite.entity.js';
import { UsersService } from '../users/users.service.js';
import type { BerandaQueryDto } from './dto/beranda-query.dto.js';
import type { ListProdukQueryDto } from './dto/list-produk-query.dto.js';
import type { ListTokoQueryDto } from './dto/list-toko-query.dto.js';
import { Kategori } from './entities/kategori.entity.js';
import { Produk } from './entities/produk.entity.js';
import { Promo as PromoEntity } from './entities/promo.entity.js';
import { Toko } from './entities/toko.entity.js';
import { Ulasan } from './entities/ulasan.entity.js';
import {
  toProdukResponse,
  toTokoResponse,
  toUlasanResponse,
} from './pencarian.mapper.js';

export interface BerandaResponse {
  lokasi: string;
  kategoriPopuler: Category[];
  bannerPromo: Promo | null;
  umkmTerdekat: TokoResponse[];
}

export interface TokoDetailResponse extends TokoResponse {
  produk: ProdukResponse[];
  ulasan: UlasanResponse[];
}

@Injectable()
export class PencarianService {
  constructor(
    @InjectRepository(Toko) private readonly tokoRepo: Repository<Toko>,
    @InjectRepository(Produk) private readonly produkRepo: Repository<Produk>,
    @InjectRepository(Kategori) private readonly kategoriRepo: Repository<Kategori>,
    @InjectRepository(PromoEntity) private readonly promoRepo: Repository<PromoEntity>,
    @InjectRepository(Ulasan) private readonly ulasanRepo: Repository<Ulasan>,
    @InjectRepository(Favorite) private readonly favoriteRepo: Repository<Favorite>,
    private readonly usersService: UsersService,
  ) {}

  async listKategori(): Promise<Category[]> {
    const rows = await this.kategoriRepo.find({ order: { sortOrder: 'ASC' } });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      icon: row.icon,
      tone: row.tone as Category['tone'],
    }));
  }

  async promoAktif(): Promise<Promo | null> {
    const promo = await this.promoRepo.findOne({ where: { active: true } });
    if (!promo) return null;
    return {
      id: promo.id,
      badge: promo.badge,
      title: promo.title,
      subtitle: promo.subtitle,
    };
  }

  private async favoriteIds(userId?: string): Promise<Set<string>> {
    if (!userId) return new Set<string>();
    const rows = await this.favoriteRepo.find({ where: { userId } });
    return new Set(rows.map((row) => row.umkmId));
  }

  /** KN-02 — `PencarianController.ambilBeranda(lokasi)` pada Gambar 70. */
  async ambilBeranda(
    userId: string | undefined,
    query: BerandaQueryDto,
  ): Promise<BerandaResponse> {
    const user = userId ? await this.usersService.findById(userId) : null;
    const lokasi = query.lokasi?.trim() || user?.location || 'Lokasi kamu';
    const kategoriPopuler = await this.listKategori();
    const bannerPromo = await this.promoAktif();

    const radiusKm = query.radiusKm ?? 2;
    const limit = query.limit ?? 5;
    const favoriteIds = await this.favoriteIds(userId);

    const rows = await this.tokoRepo.find();
    const umkmTerdekat = rows
      .filter((toko) => toko.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit)
      .map((toko) => toTokoResponse(toko, favoriteIds.has(toko.id)));

    return { lokasi, kategoriPopuler, bannerPromo, umkmTerdekat };
  }

  /** KN-03 — `PencarianController.cariUMKM(kataKunci, filter)` pada Gambar 70. */
  async cariUMKM(
    query: ListTokoQueryDto,
    userId?: string,
  ): Promise<Paginated<TokoResponse> & { message?: string }> {
    const favoriteIds = await this.favoriteIds(userId);
    const rows = await this.tokoRepo.find();
    let items = rows.map((toko) => toTokoResponse(toko, favoriteIds.has(toko.id)));

    const needle = (query.search ?? query.kataKunci ?? '').trim().toLowerCase();
    if (needle) {
      items = items.filter(
        (toko) =>
          toko.name.toLowerCase().includes(needle) ||
          toko.category.toLowerCase().includes(needle) ||
          toko.tags.some((tag) => tag.toLowerCase().includes(needle)),
      );
    }

    if (query.category && query.category !== 'Semua') {
      const wanted = query.category.toLowerCase();
      items = items.filter((toko) => toko.category.toLowerCase() === wanted);
    }

    if (query.radiusKm !== undefined) {
      items = items.filter((toko) => toko.distanceKm <= query.radiusKm!);
    }

    if (query.openNow) {
      // Toko.getJamOperasional() dipakai untuk memastikan toko memiliki jam operasional.
      items = items.filter((toko) => toko.openNow && Boolean(toko.hours));
    }

    if (query.sort === 'rating') {
      items = [...items].sort((a, b) => b.rating - a.rating);
    } else if (query.sort === 'populer') {
      items = [...items].sort((a, b) => b.reviewCount - a.reviewCount);
    } else {
      items = [...items].sort((a, b) => a.distanceKm - b.distanceKm);
    }

    const page = paginate(items, query.page, query.pageSize);
    if (page.items.length === 0) {
      return {
        ...page,
        message: 'UMKM tidak ditemukan. Coba ubah kata kunci atau filter pencarian.',
      };
    }
    return page;
  }

  /** KN-04 — `PencarianController.detailUMKM(id)` pada Gambar 70. */
  async detailUMKM(id: string, userId?: string): Promise<TokoDetailResponse> {
    const toko = await this.tokoRepo.findOne({ where: { id } });
    if (!toko) throw new NotFoundException('UMKM tidak ditemukan.');

    const favoriteIds = await this.favoriteIds(userId);
    const produk = await this.produkRepo.find({ where: { umkmId: id, isActive: true } });
    const ulasan = await this.ulasanRepo.find({
      where: { umkmId: id },
      order: { createdAt: 'DESC' },
    });

    return {
      ...toTokoResponse(toko, favoriteIds.has(toko.id)),
      produk: produk.map((row) => toProdukResponse(row)),
      ulasan: ulasan.map((row) => toUlasanResponse(row)),
    };
  }

  async listProduk(
    umkmId: string,
    query: ListProdukQueryDto,
  ): Promise<Paginated<ProdukResponse>> {
    const toko = await this.tokoRepo.findOne({ where: { id: umkmId } });
    if (!toko) throw new NotFoundException('UMKM tidak ditemukan.');

    let rows = await this.produkRepo.find({ where: { umkmId, isActive: true } });
    const needle = query.search?.trim().toLowerCase();
    if (needle) {
      rows = rows.filter((produk) => produk.name.toLowerCase().includes(needle));
    }
    return paginate(
      rows.map((row) => toProdukResponse(row)),
      query.page,
      query.pageSize,
    );
  }

  async detailProduk(umkmId: string, productId: string): Promise<ProdukResponse> {
    const produk = await this.produkRepo.findOne({
      where: { id: productId, umkmId, isActive: true },
    });
    if (!produk) throw new NotFoundException('Produk tidak ditemukan.');
    return toProdukResponse(produk);
  }

  async daftarUlasan(umkmId: string): Promise<UlasanResponse[]> {
    const toko = await this.tokoRepo.findOne({ where: { id: umkmId } });
    if (!toko) throw new NotFoundException('UMKM tidak ditemukan.');

    const rows = await this.ulasanRepo.find({
      where: { umkmId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((row) => toUlasanResponse(row));
  }
}
