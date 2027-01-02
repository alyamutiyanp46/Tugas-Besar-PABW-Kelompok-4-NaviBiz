import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import type { AuthSessionResponse } from '../common/types.js';
import { normalizePhone } from '../common/utils/phone.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';
import type { ChangePasswordDto } from './dto/change-password.dto.js';
import type { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { ResetPasswordDto } from './dto/reset-password.dto.js';

const DEMO_EMAIL = 'budi.setiawan@example.com';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly supabase: SupabaseService,
    private readonly config: ConfigService,
  ) {}

  private async buildSession(user: User): Promise<AuthSessionResponse> {
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return { accessToken, user: await this.usersService.toUserResponse(user) };
  }

  /**
   * Login lewat Supabase Auth (email + password). Setelah valid, akun lokal
   * dihubungkan otomatis ke auth.users.id bila belum punya auth_user_id.
   */
  private async loginViaSupabase(email: string, password: string): Promise<User> {
    if (!this.supabase.anon) {
      throw new ServiceUnavailableException('Supabase Auth belum dikonfigurasi.');
    }

    const { data, error } = await this.supabase.anon.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      const local = await this.usersService.findByEmail(email);
      if (local && !local.authUserId) {
        throw new UnauthorizedException({
          message:
            'Akun belum terhubung ke Supabase Auth. Jalankan migrasi akun konsumen (npm run auth:migrate).',
          fieldErrors: { email: 'Akun belum dimigrasi ke Supabase Auth.' },
        });
      }
      throw new UnauthorizedException({
        message: 'Email atau password salah.',
        fieldErrors: { password: 'Email atau password salah.' },
      });
    }

    let user = await this.usersService.findByAuthUserId(data.user.id);
    if (!user) {
      const byEmail = await this.usersService.findByEmail(email);
      if (byEmail) {
        if (byEmail.authUserId && byEmail.authUserId !== data.user.id) {
          throw new UnauthorizedException('Email sudah terhubung ke akun Supabase Auth lain.');
        }
        user = await this.usersService.linkAuthUser(byEmail, data.user.id);
      }
    }

    if (!user) {
      throw new UnauthorizedException(
        'Akun belum terdaftar sebagai pengguna Konsumen. Silakan daftar terlebih dahulu.',
      );
    }
    return user;
  }

  async login(dto: LoginDto): Promise<AuthSessionResponse> {
    const email = dto.email.trim().toLowerCase();

    // Login email + password (berlaku untuk Konsumen, Pemilik UMKM, dan Admin).
    if (!dto.phone?.trim()) {
      if (this.supabase.enabled) {
        const user = await this.loginViaSupabase(email, dto.password);
        return this.buildSession(user);
      }
      const user = await this.usersService.findByEmail(email);
      if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
        throw new UnauthorizedException({
          message: 'Email atau password salah.',
          fieldErrors: { password: 'Email atau password salah.' },
        });
      }
      return this.buildSession(user);
    }

    const phone = normalizePhone(dto.phone);

    if (phone.length < 9 || phone.length > 13) {
      throw new UnprocessableEntityException({
        message: 'Nomor WhatsApp tidak valid.',
        fieldErrors: { phone: 'Masukkan nomor WhatsApp yang valid (9-13 digit setelah +62).' },
      });
    }

    const phoneAccount = await this.usersService.findByPhone(phone);
    const emailAccount = await this.usersService.findByEmail(email);

    const fieldErrors: Record<string, string> = {};
    if (!phoneAccount) fieldErrors.phone = 'Nomor WhatsApp belum terdaftar.';
    if (!emailAccount) fieldErrors.email = 'Alamat email belum terdaftar.';

    if (phoneAccount && emailAccount) {
      if (phoneAccount.id !== emailAccount.id) {
        fieldErrors.phone = 'Nomor WhatsApp dan email tidak cocok.';
        fieldErrors.email = 'Nomor WhatsApp dan email tidak cocok.';
      } else if (!this.supabase.enabled && !(await bcrypt.compare(dto.password, phoneAccount.passwordHash))) {
        fieldErrors.password = 'Password salah.';
      }
    }

    if (Object.keys(fieldErrors).length > 0 || !phoneAccount) {
      throw new UnauthorizedException({
        message: 'Nomor WhatsApp, email, atau password salah.',
        fieldErrors,
      });
    }

    if (this.supabase.enabled) {
      const user = await this.loginViaSupabase(email, dto.password);
      if (user.id !== phoneAccount.id) {
        throw new UnauthorizedException('Nomor WhatsApp dan email tidak cocok.');
      }
      return this.buildSession(user);
    }

    return this.buildSession(phoneAccount);
  }

  /** Daftar langsung membuat akun aktif dan mengembalikan sesi (tanpa OTP). */
  async register(dto: RegisterDto): Promise<AuthSessionResponse> {
    const name = (dto.name ?? dto.full_name ?? '').trim();
    const email = dto.email.trim().toLowerCase();
    const phone = normalizePhone(dto.phone ?? dto.whatsapp_number ?? '');
    const role = dto.role ?? 'konsumen';

    const fieldErrors: Record<string, string> = {};
    if (name.length < 3) fieldErrors.name = 'Nama minimal 3 karakter.';
    if (phone.length < 9 || phone.length > 13) {
      fieldErrors.phone = 'Nomor WhatsApp harus 9-13 digit setelah +62.';
    }
    if (dto.password_confirmation !== undefined && dto.password !== dto.password_confirmation) {
      fieldErrors.password_confirmation = 'Konfirmasi password tidak cocok.';
    }
    if (Object.keys(fieldErrors).length > 0) {
      throw new UnprocessableEntityException({
        message: 'Periksa kembali data pendaftaranmu.',
        fieldErrors,
      });
    }

    const [phoneOwner, emailOwner] = await Promise.all([
      this.usersService.findByPhone(phone),
      this.usersService.findByEmail(email),
    ]);
    if (phoneOwner) fieldErrors.phone = 'Nomor WhatsApp sudah terdaftar. Silakan masuk.';
    if (emailOwner) fieldErrors.email = 'Alamat email sudah terdaftar. Silakan masuk.';
    if (Object.keys(fieldErrors).length > 0) {
      throw new UnprocessableEntityException({
        message: 'Periksa kembali data pendaftaranmu.',
        fieldErrors,
      });
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    if (this.supabase.enabled && this.supabase.admin) {
      const { data, error } = await this.supabase.admin.auth.admin.createUser({
        email,
        password: dto.password,
        email_confirm: true,
        user_metadata: {
          name,
          phone: `+62${phone}`,
          role: 'konsumen',
          portal: 'konsumen',
        },
      });

      if (error || !data.user) {
        const detail = error?.message ?? 'Coba lagi.';
        if (/already|registered|exists|duplicate/i.test(detail)) {
          fieldErrors.email = 'Alamat email sudah terdaftar di Supabase Auth. Silakan masuk.';
        } else {
          fieldErrors.email = detail;
        }
        throw new UnprocessableEntityException({
          message: 'Periksa kembali data pendaftaranmu.',
          fieldErrors,
        });
      }

      try {
        const user = await this.usersService.createUser({
          name,
          email,
          phone,
          passwordHash,
          role,
          authUserId: data.user.id,
        });
        return await this.buildSession(user);
      } catch (err) {
        // Rollback akun Supabase Auth agar tidak yatim bila penyimpanan lokal gagal.
        await this.supabase.admin.auth.admin.deleteUser(data.user.id).catch(() => undefined);
        throw err;
      }
    }

    const user = await this.usersService.createUser({ name, email, phone, passwordHash, role });
    return this.buildSession(user);
  }

  /** Ganti password pengguna yang sedang login. */
  async changePassword(userId: string, dto: ChangePasswordDto): Promise<{ message: string }> {
    const user = await this.usersService.findById(userId);

    if (
      dto.newPassword_confirmation !== undefined &&
      dto.newPassword !== dto.newPassword_confirmation
    ) {
      throw new UnprocessableEntityException({
        message: 'Periksa kembali data password.',
        fieldErrors: { newPassword_confirmation: 'Konfirmasi password tidak cocok.' },
      });
    }
    if (dto.newPassword === dto.currentPassword) {
      throw new UnprocessableEntityException({
        message: 'Password baru harus berbeda dari password saat ini.',
        fieldErrors: { newPassword: 'Password baru harus berbeda dari password saat ini.' },
      });
    }

    const newHash = await bcrypt.hash(dto.newPassword, 10);

    if (this.supabase.enabled) {
      if (!this.supabase.anon || !this.supabase.admin) {
        throw new ServiceUnavailableException('Supabase Auth belum dikonfigurasi.');
      }
      if (!user.authUserId) {
        throw new UnprocessableEntityException(
          'Akun belum terhubung ke Supabase Auth. Jalankan migrasi akun konsumen (npm run auth:migrate).',
        );
      }

      const { error: signInError } = await this.supabase.anon.auth.signInWithPassword({
        email: user.email,
        password: dto.currentPassword,
      });
      if (signInError) {
        throw new UnprocessableEntityException({
          message: 'Password saat ini salah.',
          fieldErrors: { currentPassword: 'Password saat ini salah.' },
        });
      }

      const { error: updateError } = await this.supabase.admin.auth.admin.updateUserById(
        user.authUserId,
        { password: dto.newPassword },
      );
      if (updateError) {
        throw new UnprocessableEntityException({
          message: 'Gagal mengubah password.',
          fieldErrors: { newPassword: updateError.message },
        });
      }

      // Simpan hash lokal agar tetap sinkron bila mode lokal dipakai lagi.
      user.passwordHash = newHash;
      await this.users.save(user);
      return { message: 'Password berhasil diubah.' };
    }

    if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
      throw new UnprocessableEntityException({
        message: 'Password saat ini salah.',
        fieldErrors: { currentPassword: 'Password saat ini salah.' },
      });
    }

    user.passwordHash = newHash;
    await this.users.save(user);
    return { message: 'Password berhasil diubah.' };
  }

  /** Kirim email link reset password lewat Supabase Auth (pesan selalu generik). */
  async forgotPassword(dto: ForgotPasswordDto): Promise<{ message: string }> {
    if (!this.supabase.enabled || !this.supabase.anon) {
      throw new ServiceUnavailableException(
        'Fitur lupa password memerlukan Supabase Auth. Isi konfigurasi Supabase di backend atau hubungi admin.',
      );
    }

    const email = dto.email.trim().toLowerCase();
    const redirectTo =
      this.config.get<string>('PASSWORD_RESET_REDIRECT_URL')?.trim() ||
      'http://localhost:5176/';
    const { error } = await this.supabase.anon.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) {
      // Jangan bocorkan apakah email terdaftar atau tidak.
      console.warn(`[AuthService] Gagal mengirim reset password: ${error.message}`);
    }

    return {
      message: 'Jika email terdaftar, link reset password sudah dikirim ke email tersebut.',
    };
  }

  /** Reset password memakai access token dari link recovery Supabase. */
  async resetPassword(dto: ResetPasswordDto): Promise<{ message: string }> {
    if (dto.newPassword_confirmation !== undefined && dto.newPassword !== dto.newPassword_confirmation) {
      throw new UnprocessableEntityException({
        message: 'Periksa kembali data password.',
        fieldErrors: { newPassword_confirmation: 'Konfirmasi password tidak cocok.' },
      });
    }
    if (!this.supabase.enabled || !this.supabase.admin) {
      throw new ServiceUnavailableException('Reset password memerlukan Supabase Auth.');
    }

    const { data, error } = await this.supabase.admin.auth.getUser(dto.accessToken);
    if (error || !data.user) {
      throw new UnprocessableEntityException({
        message: 'Link reset password tidak valid atau sudah kedaluwarsa. Minta link baru.',
        fieldErrors: { accessToken: 'Link reset tidak valid atau kedaluwarsa.' },
      });
    }

    // Hanya ubah akun yang memang terdaftar di schema konsumen (bukan akun role lain).
    let user = await this.usersService.findByAuthUserId(data.user.id);
    if (!user && data.user.email) {
      const byEmail = await this.usersService.findByEmail(data.user.email);
      if (byEmail) {
        if (byEmail.authUserId && byEmail.authUserId !== data.user.id) {
          throw new UnprocessableEntityException('Email terhubung ke akun Supabase Auth lain.');
        }
        user = await this.usersService.linkAuthUser(byEmail, data.user.id);
      }
    }
    if (!user) {
      throw new UnprocessableEntityException(
        'Akun ini tidak terdaftar sebagai pengguna Konsumen. Reset password tidak dapat dilakukan di sini.',
      );
    }

    const { error: updateError } = await this.supabase.admin.auth.admin.updateUserById(
      data.user.id,
      { password: dto.newPassword },
    );
    if (updateError) {
      throw new UnprocessableEntityException({
        message: 'Gagal menyimpan password baru.',
        fieldErrors: { newPassword: updateError.message },
      });
    }

    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    await this.users.save(user);
    return { message: 'Password berhasil direset. Silakan masuk dengan password baru.' };
  }

  /**
   * Login Google mode demo: belum ada verifikasi Google OAuth, jadi sesi
   * dibuat untuk akun demo (sama seperti perilaku mock di frontend).
   */
  async loginWithGoogle(): Promise<AuthSessionResponse> {
    let user = await this.usersService.findByEmail(DEMO_EMAIL);
    if (!user) {
      user = (await this.users.findOne({ where: {}, order: { createdAt: 'ASC' } })) ?? null;
    }
    if (!user) {
      throw new UnauthorizedException('Akun demo belum tersedia.');
    }
    return this.buildSession(user);
  }
}
