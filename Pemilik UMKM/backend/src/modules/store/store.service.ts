import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../common/supabase/supabase.service';

@Injectable()
export class StoreService {
  constructor(private readonly supabase: SupabaseService) {}

  private requireOwner(user: any) {
    if (!['pemilik_umkm', 'admin'].includes(user.role)) throw new ForbiddenException('Fitur ini hanya untuk pemilik UMKM.');
  }

  async categories() {
    const { data, error } = await this.supabase.adminClient().from('business_categories').select('id,name').order('id');
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async get(user: any) {
    this.requireOwner(user);
    const { data, error } = await this.supabase.adminClient().from('stores').select('*,business_categories(name)').eq('owner_user_id', user.id).maybeSingle();
    if (error) throw new BadRequestException(error.message);
    if (!data) return null;
    return { ...data, category_name: data.business_categories?.name ?? null, business_categories: undefined };
  }

  async save(user: any, input: Record<string, any>) {
    this.requireOwner(user);
    const required = ['store_name', 'address', 'whatsapp_number', 'business_category_id'];
    const missing = required.filter((key) => input[key] === undefined || String(input[key]).trim() === '');
    if (missing.length) throw new BadRequestException({ message: 'Data toko belum lengkap.', fieldErrors: Object.fromEntries(missing.map((key) => [key, `${key} wajib diisi.`])) });
    const payload = {
      owner_user_id: user.id,
      store_name: String(input.store_name).trim(),
      address: String(input.address).trim(),
      whatsapp_number: String(input.whatsapp_number).trim(),
      business_category_id: Number(input.business_category_id),
      business_category_other: input.business_category_other ? String(input.business_category_other).trim() : null,
      setup_step: Number(input.setup_step ?? 1),
      setup_status: input.setup_status === 'done' ? 'done' : 'draft',
    };
    if (!Number.isInteger(payload.business_category_id)) throw new BadRequestException('Kategori usaha tidak valid.');
    const { data, error } = await this.supabase.adminClient().from('stores').upsert(payload, { onConflict: 'owner_user_id' }).select('*,business_categories(name)').single();
    if (error) throw new BadRequestException(error.message);
    return { ...data, category_name: data.business_categories?.name ?? null, business_categories: undefined };
  }

  async storeId(user: any): Promise<string> {
    this.requireOwner(user);
    const { data, error } = await this.supabase.adminClient().from('stores').select('id').eq('owner_user_id', user.id).maybeSingle();
    if (error) throw new BadRequestException(error.message);
    if (!data) throw new NotFoundException('Profil toko belum dibuat.');
    return data.id;
  }
}
