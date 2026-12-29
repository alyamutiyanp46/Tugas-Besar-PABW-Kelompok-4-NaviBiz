import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Produk } from '../pencarian/entities/produk.entity.js';
import { newId } from '../common/utils/id.js';
import type { ProductBodyDto } from './dto/product-body.dto.js';
import type { Store } from './entities/store.entity.js';
import { StoreService } from './store.service.js';

export interface UploadedProductImage {
  filename: string;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface OwnerProductResponse {
  id: string;
  store_id: string;
  umkm_id: string;
  product_name: string;
  icon: string;
  category_name: string | null;
  price: number;
  cost: number | null;
  stock: number;
  sku: string | null;
  image_path: string | null;
  is_active: number;
  description: string;
}

@Injectable()
export class OwnerProductsService {
  constructor(
    @InjectRepository(Produk) private readonly products: Repository<Produk>,
    private readonly storeService: StoreService,
  ) {}

  private toResponse(product: Produk): OwnerProductResponse {
    return {
      id: product.id,
      store_id: product.storeId ?? '',
      umkm_id: product.umkmId,
      product_name: product.name,
      icon: product.imageIcon,
      category_name: product.categoryName,
      price: product.price,
      cost: product.cost,
      stock: product.stock,
      sku: product.sku,
      image_path: product.imagePath,
      is_active: product.isActive ? 1 : 0,
      description: product.description,
    };
  }

  private async requireStore(userId: string): Promise<Store> {
    const store = await this.storeService.findStore(userId);
    if (!store) throw new NotFoundException('Profil toko belum dibuat.');
    return store;
  }

  private parseNumber(value: unknown): number | undefined {
    if (value === undefined || value === null || value === '') return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  async list(userId: string): Promise<OwnerProductResponse[]> {
    const store = await this.requireStore(userId);
    const items = await this.products.find({
      where: { storeId: String(store.id), isActive: true },
      order: { id: 'DESC' },
    });
    return items.map((product) => this.toResponse(product));
  }

  async get(userId: string, id: string): Promise<OwnerProductResponse> {
    const store = await this.requireStore(userId);
    const product = await this.products.findOne({
      where: { id, storeId: String(store.id) },
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan.');
    return this.toResponse(product);
  }

  async create(
    userId: string,
    dto: ProductBodyDto,
    file?: UploadedProductImage,
  ): Promise<OwnerProductResponse> {
    const store = await this.requireStore(userId);
    const name = dto.product_name?.trim() ?? '';
    if (!name) throw new UnprocessableEntityException('product_name wajib diisi.');

    const price = this.parseNumber(dto.price);
    const stock = this.parseNumber(dto.stock);
    if (price === undefined) throw new UnprocessableEntityException('price wajib diisi.');
    if (stock === undefined) throw new UnprocessableEntityException('stock wajib diisi.');

    const toko = await this.storeService.ensureTokoForStore(store);
    const product = this.products.create({
      id: newId('prd'),
      umkmId: toko.id,
      name,
      description: dto.description ?? '',
      price: Math.max(0, price),
      rating: 0,
      reviewCount: 0,
      imageIcon: dto.icon?.trim() || '📦',
      accent: '#2563eb',
      featured: false,
      optionGroups: [],
      storeId: String(store.id),
      stock: Math.max(0, Math.trunc(stock)),
      cost: this.parseNumber(dto.cost) ?? null,
      sku: dto.sku?.trim() || null,
      categoryName: dto.category_name?.trim() || null,
      imagePath: file?.filename ?? (dto.image_path?.trim() || null),
      isActive: true,
    });
    await this.products.save(product);
    return this.toResponse(product);
  }

  async update(
    userId: string,
    id: string,
    dto: ProductBodyDto,
    file?: UploadedProductImage,
  ): Promise<OwnerProductResponse> {
    const store = await this.requireStore(userId);
    const product = await this.products.findOne({
      where: { id, storeId: String(store.id) },
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan.');

    if (dto.product_name !== undefined) product.name = dto.product_name.trim();
    if (dto.price !== undefined) {
      const price = this.parseNumber(dto.price);
      if (price !== undefined) product.price = Math.max(0, price);
    }
    if (dto.stock !== undefined) {
      const stock = this.parseNumber(dto.stock);
      if (stock !== undefined) product.stock = Math.max(0, Math.trunc(stock));
    }
    if (dto.cost !== undefined) {
      product.cost = this.parseNumber(dto.cost) ?? null;
    }
    if (dto.sku !== undefined) product.sku = dto.sku.trim() || null;
    if (dto.category_name !== undefined) {
      product.categoryName = dto.category_name.trim() || null;
    }
    if (dto.icon !== undefined) product.imageIcon = dto.icon.trim() || '📦';
    if (dto.description !== undefined) product.description = dto.description ?? '';
    if (file) {
      product.imagePath = file.filename;
    } else if (dto.image_path !== undefined) {
      product.imagePath = dto.image_path.trim() || null;
    }
    if (dto.is_active !== undefined) {
      product.isActive = !(
        dto.is_active === false ||
        dto.is_active === 0 ||
        dto.is_active === '0' ||
        dto.is_active === 'false'
      );
    }

    await this.products.save(product);
    return this.toResponse(product);
  }

  async remove(userId: string, id: string): Promise<null> {
    const store = await this.requireStore(userId);
    const product = await this.products.findOne({
      where: { id, storeId: String(store.id) },
    });
    if (!product) throw new NotFoundException('Produk tidak ditemukan.');
    product.isActive = false;
    await this.products.save(product);
    return null;
  }
}
