import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../common/supabase/supabase.service';
import { AuthService } from '../auth/auth.service';

const SETTINGS_DEFAULT = { pushOrderUpdates: true, pushPromos: false, darkMode: false, language: 'id' };

@Injectable()
export class ProfileService {
  constructor(private readonly supabase: SupabaseService, private readonly auth: AuthService) {}

  async get(user: any) {
    const { data, error } = await this.supabase.adminClient().from('profiles').select('*').eq('id', user.id).single();
    if (error || !data) throw new NotFoundException('Profil tidak ditemukan.');
    return this.auth.toUser(data, user.authUser);
  }

  async update(user: any, input: Record<string, any>) {
    const patch: Record<string, any> = {};
    if (typeof input.name === 'string') patch.name = input.name.trim();
    if (typeof input.full_name === 'string') patch.name = input.full_name.trim();
    if (typeof input.location === 'string') patch.location = input.location.trim();
    if (input.avatarUrl !== undefined) patch.avatar_url = input.avatarUrl;
    if (input.avatar_url !== undefined) patch.avatar_url = input.avatar_url;
    if (input.phone !== undefined && input.phone !== user.phone) throw new BadRequestException('Perubahan nomor perlu OTP baru.');
    if (input.email !== undefined && input.email.toLowerCase() !== String(user.email).toLowerCase()) throw new BadRequestException('Perubahan email perlu proses konfirmasi email.');
    patch.updated_at = new Date().toISOString();
    const { data, error } = await this.supabase.adminClient().from('profiles').update(patch).eq('id', user.id).select('*').single();
    if (error) throw new BadRequestException(error.message);
    return this.auth.toUser(data, user.authUser);
  }

  async upgradeRole(user: any, targetRole: string) {
    if (targetRole !== 'pemilik_umkm' || user.role !== 'calon_pemilik') throw new ForbiddenException('Upgrade role hanya tersedia untuk calon pemilik UMKM.');
    const { data, error } = await this.supabase.adminClient().from('profiles').update({ role: 'pemilik_umkm', updated_at: new Date().toISOString() }).eq('id', user.id).eq('role', 'calon_pemilik').select('*').single();
    if (error || !data) throw new BadRequestException('Role tidak dapat diperbarui.');
    return this.auth.toUser(data, user.authUser);
  }

  async settings(user: any) {
    const { data, error } = await this.supabase.adminClient().from('profiles').select('settings').eq('id', user.id).single();
    if (error) throw new NotFoundException('Pengaturan akun tidak ditemukan.');
    return { ...SETTINGS_DEFAULT, ...(data.settings ?? {}) };
  }

  async updateSettings(user: any, input: Record<string, any>) {
    const current = await this.settings(user);
    const settings = { ...current, ...input };
    const { error } = await this.supabase.adminClient().from('profiles').update({ settings, updated_at: new Date().toISOString() }).eq('id', user.id);
    if (error) throw new BadRequestException(error.message);
    return settings;
  }
}
