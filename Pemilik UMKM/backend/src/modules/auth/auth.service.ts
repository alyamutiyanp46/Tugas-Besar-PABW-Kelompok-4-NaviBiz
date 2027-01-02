import { BadRequestException, ConflictException, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { SupabaseService } from '../../common/supabase/supabase.service';

const cleanPhone = (value: string) => {
  const digits = value.replace(/\D/g, '').replace(/^0+/, '').replace(/^62/, '');
  if (digits.length < 9 || digits.length > 13) throw new BadRequestException({ message: 'Nomor WhatsApp harus 9-13 digit setelah +62.', fieldErrors: { phone: 'Nomor WhatsApp harus 9-13 digit setelah +62.' } });
  return `+62${digits}`;
};

@Injectable()
export class AuthService {
  constructor(private readonly supabase: SupabaseService) {}

  async login(input: { email: string; password: string }) {
    const email = String(input.email ?? '').trim().toLowerCase();
    const password = String(input.password ?? '');
    const { data, error } = await this.supabase.publicClient().auth.signInWithPassword({ email, password });
    if (error || !data.user || !data.session) {
      const message = error?.message.toLowerCase() ?? '';
      if (message.includes('email not confirmed')) throw new UnauthorizedException('Email belum dikonfirmasi. Konfirmasi email atau nonaktifkan Confirm email untuk uji lokal.');
      throw new UnauthorizedException('Email atau password salah. Periksa kembali data akun yang didaftarkan.');
    }
    const { data: profile, error: profileError } = await this.supabase.adminClient().from('profiles').select('*').eq('id', data.user.id).maybeSingle();
    if (profileError || !profile) throw new ServiceUnavailableException('Akun ditemukan, tetapi profilnya belum tersedia. Jalankan migration profil Supabase.');
    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      user: this.toUser(profile, data.user),
    };
  }

  async register(input: Record<string, any>) {
    const name = String(input.full_name ?? input.name ?? '').trim();
    const email = String(input.email ?? '').trim().toLowerCase();
    const phone = cleanPhone(String(input.whatsapp_number ?? input.phone ?? ''));
    const kabupaten_kota = String(input.kabupaten_kota ?? '').trim();
    const kecamatan = String(input.kecamatan ?? '').trim();
    const password = String(input.password ?? '');
    const role = input.full_name ? 'pemilik_umkm' : (input.role === 'calon_pemilik' ? 'calon_pemilik' : 'konsumen');
    if (name.length < 3 || !email || password.length < 8) throw new BadRequestException('Nama, email, dan password minimal 8 karakter wajib diisi.');
    if (input.password_confirmation && input.password_confirmation !== password) throw new BadRequestException({ message: 'Konfirmasi password tidak cocok.', fieldErrors: { password_confirmation: 'Konfirmasi password tidak cocok.' } });

    // Check the application profile before Supabase Auth invokes the profile
    // creation trigger. A duplicate phone otherwise surfaces as the vague
    // Supabase error "Database error saving new user" from that trigger.
    const admin = this.supabase.adminClient();
    const [{ data: emailProfile, error: emailLookupError }, { data: phoneProfile, error: phoneLookupError }] = await Promise.all([
      admin.from('profiles').select('id').ilike('email', email).maybeSingle(),
      admin.from('profiles').select('id').eq('phone', phone).maybeSingle(),
    ]);
    if (emailLookupError || phoneLookupError) throw new ServiceUnavailableException('Tidak dapat memeriksa akun. Pastikan tabel profiles dan izin service role sudah aktif.');
    if (emailProfile || phoneProfile) throw new ConflictException('Email atau nomor WhatsApp sudah terdaftar. Gunakan data lain atau hapus akun uji lama di Supabase Authentication → Users.');

    // Phone OTP is used for the consumer and calon-pemilik registration flows.
    // PU-01 has no OTP use case and uses email/password registration.
    const auth = this.supabase.publicClient().auth;
    // portal: 'pemilik' dipakai trigger private.handle_new_auth_user() agar hanya
    // pendaftaran lewat portal pemilik yang dibuatkan baris pemilik.profiles.
    const result = role === 'pemilik_umkm'
      ? await auth.signUp({ email, password, options: { data: { name, phone, role, portal: 'pemilik' } } })
      : await auth.signUp({ phone, password, options: { channel: 'sms', data: { name, email, role, portal: 'pemilik' } } });
    if (result.error) {
      const message = result.error.message.toLowerCase();
      if (message.includes('already') || message.includes('registered') || message.includes('exists')) throw new ConflictException('Email atau nomor WhatsApp sudah terdaftar.');
      throw new BadRequestException(result.error.message);
    }

    const user = result.data.user;
    if (!user) throw new ServiceUnavailableException('Supabase Auth tidak mengembalikan akun.');
    // Role is written by the trusted backend, never accepted from user_metadata
    // in the database trigger (user_metadata can be edited by the account owner).
    const { error: roleError } = await this.supabase.adminClient().from('profiles').update({ role, kabupaten_kota, kecamatan, updated_at: new Date().toISOString() }).eq('id', user.id);
    if (roleError) throw new ServiceUnavailableException('Akun terbentuk, tetapi profil Supabase gagal disiapkan.');
    const profile = { id: user.id, name, email, phone, role, kabupaten_kota, kecamatan, location: 'Lokasi belum diatur', avatarUrl: null, stats: { totalOrders: 0, favorites: 0, rewardPoints: 0 } };
    if (role === 'pemilik_umkm') {
      return { user: profile, accessToken: result.data.session?.access_token ?? null, requiresEmailConfirmation: !result.data.session };
    }
    return { user: profile, phone, otpSentTo: phone, expiresInSeconds: 300, accessToken: result.data.session?.access_token ?? null };
  }

  async verifyPhoneOtp(phoneValue: string | undefined, code: string, accessToken?: string) {
    let phone = phoneValue;
    if (!phone && accessToken) {
      const authenticated = await this.supabase.userFromToken(accessToken);
      phone = authenticated?.phone;
    }
    if (!phone) throw new BadRequestException({ message: 'Nomor WhatsApp diperlukan untuk memeriksa OTP.', fieldErrors: { phone: 'Nomor WhatsApp diperlukan.' } });
    const normalized = cleanPhone(phone);
    const { data, error } = await this.supabase.publicClient().auth.verifyOtp({ phone: normalized, token: code, type: 'sms' });
    if (error || !data.user || !data.session) throw new UnauthorizedException('Kode OTP salah atau sudah kedaluwarsa.');
    const { data: profile, error: profileError } = await this.supabase.adminClient().from('profiles').select('*').eq('id', data.user.id).single();
    if (profileError) throw new ServiceUnavailableException('Profil belum tersedia setelah verifikasi. Jalankan migrasi Supabase.');
    return { accessToken: data.session.access_token, refreshToken: data.session.refresh_token, user: this.toUser(profile, data.user) };
  }

  toUser(profile: any, authUser?: any) {
    return {
      id: profile.id,
      name: profile.name,
      full_name: profile.name,
      email: profile.email,
      phone: profile.phone,
      whatsapp_number: profile.phone,
      kabupaten_kota: profile.kabupaten_kota ?? '',
      kecamatan: profile.kecamatan ?? '',
      location: profile.location ?? 'Lokasi belum diatur',
      avatarUrl: profile.avatar_url ?? null,
      role: profile.role,
      isVerified: Boolean(authUser?.phone_confirmed_at || authUser?.email_confirmed_at),
      stats: { totalOrders: 0, favorites: 0, rewardPoints: 0 },
    };
  }
}
