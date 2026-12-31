import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../common/supabase/supabase.service';
import { StoreService } from '../store/store.service';

@Injectable()
export class SalesService {
  constructor(private readonly supabase: SupabaseService, private readonly stores: StoreService) {}

  async list(user: any, id?: string) {
    const storeId = await this.stores.storeId(user);
    let query = this.supabase.adminClient().from('sales').select('*,sale_items(*,products(product_name))').eq('store_id', storeId).order('created_at', { ascending: false });
    if (id) query = query.eq('id', id);
    const { data, error } = await query;
    if (error) throw new BadRequestException(error.message);
    if (id && !data?.length) throw new NotFoundException('Penjualan tidak ditemukan.');
    return id ? data?.[0] : data;
  }

  async create(user: any, input: Record<string, any>) {
    if (!Array.isArray(input.items) || input.items.length === 0) throw new BadRequestException('Item penjualan wajib diisi.');
    const storeId = await this.stores.storeId(user);
    const { data, error } = await this.supabase.adminClient().rpc('create_store_sale', {
      p_store_id: storeId,
      p_items: input.items,
      p_payment_method: String(input.payment_method ?? input.payment_method_code ?? 'tunai'),
      p_customer_name: input.customer_name ?? null,
      p_discount_type: input.discount_type ?? 'percent',
      p_discount_value: Number(input.discount_value ?? 0),
      p_note: input.note ?? null,
    });
    if (error) throw new BadRequestException(error.message);
    return data;
  }
}
