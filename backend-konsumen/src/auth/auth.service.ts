import { Injectable, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import type { AuthSessionResponse } from '../common/types.js';
import { normalizePhone } from '../common/utils/phone.js';
import { User } from '../users/entities/user.entity.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

const DEMO_EMAIL = 'budi.setiawan@example.com';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  private async buildSession(user: User): Promise<AuthSessionResponse> {
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return { accessToken, user: await this.usersService.toUserResponse(user) };
  }

  async login(dto: LoginDto): Promise<AuthSessionResponse> {
    const email = dto.email.trim().toLowerCase();

    // Pemilik UMKM masuk hanya dengan email + password.
    if (!dto.phone?.trim()) {
      const user = await this.usersService.findByEmail(email);
      if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
        throw new UnauthorizedException({
          message: 'Email atau password salah.',
          fieldErrors: { password: 'Email atau password salah.' },
        });
      }
      if (user.role !== 'umkm' && user.role !== 'admin') {
        throw new UnauthorizedException('Akun ini bukan akun Pemilik UMKM.');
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
      } else if (!(await bcrypt.compare(dto.password, phoneAccount.passwordHash))) {
        fieldErrors.password = 'Password salah.';
      }
    }

    if (Object.keys(fieldErrors).length > 0 || !phoneAccount) {
      throw new UnauthorizedException({
        message: 'Nomor WhatsApp, email, atau password salah.',
        fieldErrors,
      });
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
    const user = await this.usersService.createUser({ name, email, phone, passwordHash, role });
    return this.buildSession(user);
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
