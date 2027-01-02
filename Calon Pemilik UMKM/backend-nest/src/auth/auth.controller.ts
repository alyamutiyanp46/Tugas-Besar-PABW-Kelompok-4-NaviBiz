import { BadRequestException, Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import {
  DEFAULT_IDE_VALIDASI,
  DEFAULT_LEGAL_DOCS,
  DEFAULT_MODAL_DATA,
  DEFAULT_PERSIAPAN_BUKA,
  mapProfile,
} from '../common/defaults';

@Controller('auth')
export class AuthController {
  constructor(private readonly supabase: SupabaseService) {}

  @Post('register')
  async register(@Body() body: any) {
    const { name, email, phone = '', password } = body || {};
    const role = 'calon_pemilik'; // role tidak boleh ditentukan oleh pendaftar
    if (!name || !email || !password) {
      throw new BadRequestException('Nama, email, dan password wajib diisi.');
    }
    if (String(password).length < 8) {
      throw new BadRequestException('Password minimal 8 karakter.');
    }

    // OTP dihapus: akun langsung dikonfirmasi agar user bisa masuk ke quiz
    const { data: created, error: createErr } = await this.supabase.admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name, phone, role },
    });

    if (createErr || !created?.user) {
      throw new BadRequestException(createErr?.message || 'Gagal membuat akun.');
    }

    const userId = created.user.id;

    // Seed profil + data awal user
    const { error: profileInsertErr } = await this.supabase.admin.from('profiles').upsert(
      {
        id: userId,
        name,
        email,
        phone,
        role,
        address: body.address || '',
        district: body.district || '',
        city: body.city || '',
        is_verified: true,
        has_completed_quiz: false,
      },
      { onConflict: 'id' },
    );
    if (profileInsertErr) {
      throw new BadRequestException(`Gagal menyimpan profil: ${profileInsertErr.message}`);
    }

    await Promise.all([
      this.supabase.admin.from('roadmap_progress').insert({
        user_id: userId,
        current_stage: 1,
        completion_pct: 0,
        completed_stages: [],
      }),
      this.supabase.admin.from('ide_validasi').insert({
        user_id: userId,
        data: DEFAULT_IDE_VALIDASI,
      }),
      this.supabase.admin.from('modal_plans').insert({
        user_id: userId,
        data: DEFAULT_MODAL_DATA,
      }),
      this.supabase.admin.from('business_plans').insert({
        user_id: userId,
        nama_usaha: `Usaha ${name.split(' ')[0]}`,
        pemilik_name: name,
      }),
      this.supabase.admin.from('legal_documents').insert(
        DEFAULT_LEGAL_DOCS.map((doc) => ({ ...doc, user_id: userId })),
      ),
      this.supabase.admin.from('persiapan_buka').insert({
        user_id: userId,
        data: DEFAULT_PERSIAPAN_BUKA,
      }),
      this.supabase.admin.from('notifications').insert({
        user_id: userId,
        title: 'Selamat datang di NaviBiz!',
        body: 'Mulai dengan mengisi quiz profil bisnis untuk mendapatkan rekomendasi usaha terbaik.',
        read: false,
      }),
    ]);

    const { data: sessionData } = await this.supabase.public.auth.signInWithPassword({
      email,
      password,
    });

    const { data: profile } = await this.supabase.admin
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    return {
      success: true,
      data: {
        user: mapProfile(profile),
        accessToken: sessionData?.session?.access_token || '',
        refreshToken: sessionData?.session?.refresh_token || '',
      },
    };
  }

  @Post('login')
  async login(@Body() body: any) {
    const { email, phone, password } = body || {};
    if ((!email && !phone) || !password) {
      throw new BadRequestException('Email/nomor WhatsApp dan password wajib diisi.');
    }

    let resolvedEmail = (email || '').trim();
    if (!resolvedEmail && phone) {
      const { data: byPhone } = await this.supabase.admin
        .from('profiles')
        .select('email')
        .eq('phone', String(phone).trim())
        .maybeSingle();
      resolvedEmail = byPhone?.email || '';
    }

    if (!resolvedEmail) {
      throw new UnauthorizedException('Akun tidak ditemukan.');
    }

    const { data, error } = await this.supabase.public.auth.signInWithPassword({
      email: resolvedEmail,
      password,
    });

    if (error || !data?.session || !data?.user) {
      throw new UnauthorizedException('Email/nomor WhatsApp atau password tidak sesuai.');
    }

    let { data: profile } = await this.supabase.admin
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    if (!profile) {
      const fallbackName =
        data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'Pengguna';
      const { data: created } = await this.supabase.admin
        .from('profiles')
        .upsert(
          {
            id: data.user.id,
            name: fallbackName,
            email: data.user.email || resolvedEmail,
            phone: data.user.user_metadata?.phone || '',
            role: data.user.user_metadata?.role || 'calon_pemilik',
            is_verified: true,
          },
          { onConflict: 'id' },
        )
        .select('*')
        .maybeSingle();
      profile = created;
    }

    return {
      success: true,
      data: {
        user: mapProfile(profile),
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
      },
    };
  }

  @Post('logout')
  async logout() {
    return { success: true, data: true };
  }
}