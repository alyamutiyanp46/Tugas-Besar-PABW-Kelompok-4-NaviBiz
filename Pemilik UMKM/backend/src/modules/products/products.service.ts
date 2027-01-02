import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { SupabaseService } from '../../common/supabase/supabase.service';
import { StoreService } from '../store/store.service';

export interface UploadedImage { buffer: Buffer; mimetype: string; size: number; originalname: string }

@Injectable()
export class ProductsService {
  constructor(private readonly supabase: SupabaseService, private readonly stores: StoreService) {}

  async list(user: any) {
    const storeId = await this.stores.storeId(user);
    const { data, error } = await this.supabase.adminClient().from('products').select('*').eq('store_id', storeId).eq('is_active', true).order('created_at', { ascending: false });
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async find(user: any, id: string) {
    const storeId = await this.stores.storeId(user);
    const { data, error } = await this.supabase.adminClient().from('products').select('*').eq('store_id', storeId).eq('id', id).eq('is_active', true).maybeSingle();
    if (error) throw new BadRequestException(error.message);
    if (!data) throw new NotFoundException('Produk tidak ditemukan.');
    return data;
  }

  private validate(input: Record<string, any>, partial = false) {
    if (!partial && !String(input.product_name ?? '').trim()) throw new BadRequestException({ message: 'Nama produk wajib diisi.', fieldErrors: { product_name: 'Wajib diisi.' } });
    if (!partial && (input.price === undefined || input.price === '' || !Number.isFinite(Number(input.price)) || Number(input.price) < 0)) throw new BadRequestException('Harga produk tidak valid.');
    if (!partial && (input.stock === undefined || input.stock === '' || !Number.isInteger(Number(input.stock)) || Number(input.stock) < 0)) throw new BadRequestException('Stok harus berupa angka nol atau lebih.');
    if (input.price !== undefined && (!Number.isFinite(Number(input.price)) || Number(input.price) < 0)) throw new BadRequestException('Harga produk tidak valid.');
    if (input.stock !== undefined && (!Number.isInteger(Number(input.stock)) || Number(input.stock) < 0)) throw new BadRequestException('Stok harus berupa angka nol atau lebih.');
  }

  private payload(input: Record<string, any>) {
    const allowed = ['product_name', 'icon', 'category_name', 'price', 'cost', 'stock', 'sku', 'description', 'image_path'];
    const result: Record<string, any> = {};
    for (const key of allowed) if (input[key] !== undefined) result[key] = input[key];
    if (result.price !== undefined) result.price = Number(result.price);
    if (result.cost !== undefined && result.cost !== '') result.cost = Number(result.cost);
    if (result.stock !== undefined) result.stock = Number(result.stock);
    if (result.sku !== undefined) {
      const sku = String(result.sku ?? '').trim();
      result.sku = sku || null;
    }
    return result;
  }

  private rethrowProductError(error: any): never {
    if (error?.code === '23505' && String(error?.message ?? '').includes('products_store_sku_unique')) {
      throw new BadRequestException('Kode SKU sudah dipakai produk lain di toko ini. Gunakan kode SKU lain.');
    }
    throw new BadRequestException(error.message);
  }

  async create(user: any, input: Record<string, any>) {
    this.validate(input);
    const storeId = await this.stores.storeId(user);
    const { data, error } = await this.supabase.adminClient().from('products').insert({ store_id: storeId, ...this.payload(input), is_active: true }).select('*').single();
    if (error) this.rethrowProductError(error);
    return data;
  }

  async update(user: any, id: string, input: Record<string, any>) {
    this.validate(input, true);
    await this.find(user, id);
    const { data, error } = await this.supabase.adminClient().from('products').update({ ...this.payload(input), updated_at: new Date().toISOString() }).eq('id', id).select('*').single();
    if (error) this.rethrowProductError(error);
    return data;
  }

  async remove(user: any, id: string) {
    await this.find(user, id);
    const { error } = await this.supabase.adminClient().from('products').update({ is_active: false, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) throw new BadRequestException(error.message);
    return null;
  }

  async uploadImage(user: any, id: string | undefined, file: UploadedImage) {
    if (!file || !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype) || file.size > 2 * 1024 * 1024) throw new BadRequestException('Gambar harus JPG, PNG, WebP, atau GIF maksimal 2 MB.');
    const storeId = await this.stores.storeId(user);
    if (id) await this.find(user, id);
    const ext = file.mimetype === 'image/jpeg' ? 'jpg' : file.mimetype.split('/')[1];
    const path = `${storeId}/${randomUUID()}.${ext}`;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? 'product-images';
    const { error } = await this.supabase.adminClient().storage.from(bucket).upload(path, file.buffer, { contentType: file.mimetype, upsert: false });
    if (error) throw new BadRequestException(`Upload gagal: ${error.message}`);
    const { data } = this.supabase.adminClient().storage.from(bucket).getPublicUrl(path);
    return id ? this.update(user, id, { image_path: data.publicUrl }) : { image_path: data.publicUrl };
  }
}
