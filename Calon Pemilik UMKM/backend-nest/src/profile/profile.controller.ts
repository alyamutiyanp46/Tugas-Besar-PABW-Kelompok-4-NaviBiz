import { Body, Controller, Get, InternalServerErrorException, Patch, Post, UseGuards } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthUser, CurrentUser, SupabaseAuthGuard } from '../common/auth.guard';
import { mapProfile } from '../common/defaults';

@Controller('profile')
@UseGuards(SupabaseAuthGuard)
export class ProfileController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get('me')
  async getMe(@CurrentUser() user: AuthUser) {
    let { data, error } = await this.supabase.admin
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      throw new InternalServerErrorException(`Gagal memuat profil: ${error.message}`);
    }

    if (!data) {
      const { data: authData } = await this.supabase.admin.auth.admin.getUserById(user.id);
      const authUser = authData?.user;
      const fallbackName =
        authUser?.user_metadata?.name || user.email?.split('@')[0] || 'Pengguna';
      const { data: created, error: insertErr } = await this.supabase.admin
        .from('profiles')
        .upsert(
          {
            id: user.id,
            name: fallbackName,
            email: authUser?.email || user.email,
            phone: authUser?.user_metadata?.phone || '',
            role: authUser?.user_metadata?.role || user.role || 'calon_pemilik',
            is_verified: true,
          },
          { onConflict: 'id' },
        )
        .select('*')
        .maybeSingle();

      if (insertErr || !created) {
        throw new InternalServerErrorException(
          insertErr?.message || 'Profil tidak ditemukan di database.',
        );
      }
      data = created;
    }

    return { success: true, data: mapProfile(data) };
  }

  @Patch('me')
  async updateMe(@CurrentUser() user: AuthUser, @Body() body: any) {
    const allowed: Record<string, any> = { updated_at: new Date().toISOString() };
    if (body.name !== undefined) allowed.name = body.name;
    if (body.phone !== undefined) allowed.phone = body.phone;
    if (body.address !== undefined) allowed.address = body.address;
    if (body.city !== undefined) allowed.city = body.city;
    if (body.district !== undefined) allowed.district = body.district;
    if (body.avatarUrl !== undefined) allowed.avatar_url = body.avatarUrl;

    const { data, error } = await this.supabase.admin
      .from('profiles')
      .update(allowed)
      .eq('id', user.id)
      .select('*')
      .single();
    if (error) throw new InternalServerErrorException(error.message);

    return { success: true, data: mapProfile(data) };
  }

  @Post('upgrade-role')
  async upgradeRole(@CurrentUser() user: AuthUser, @Body() body: any) {
    const targetRole = body?.targetRole === 'pemilik_umkm' ? 'pemilik_umkm' : 'pemilik_umkm';
    const { data } = await this.supabase.admin
      .from('profiles')
      .update({ role: targetRole, updated_at: new Date().toISOString() })
      .eq('id', user.id)
      .select('*')
      .single();

    return { success: true, data: mapProfile(data) };
  }
}