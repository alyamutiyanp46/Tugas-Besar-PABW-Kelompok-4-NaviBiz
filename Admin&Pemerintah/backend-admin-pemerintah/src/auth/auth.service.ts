import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Profile, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import { LoginDto } from './auth.dto.js';
import { signLocalToken } from './local-token.js';

export function serializeOwner(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    businessName: user.businessName,
    category: user.category,
    address: '',
    avatarUrl: null,
    role: user.role === 'pemilik_umkm' ? 'pemilik_umkm' : 'calon_pemilik',
    isVerified: user.status === 'verified',
    hasCompletedQuiz: true,
    joinedAt: user.joinedAt.toISOString().slice(0, 10),
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private staff(profile: Profile) {
    return { id: profile.id, name: profile.name, email: profile.email, role: profile.role };
  }

  private async ownerLogin(user: User, token: string) {
    const owner = serializeOwner(user);
    // Bentuk respons dipakai dua frontend: panel staf (token/user) dan calon pemilik (data.accessToken/data.user).
    return { token, user: owner, data: { accessToken: token, user: owner } };
  }

  async login(dto: LoginDto) {
    if (!this.supabase.enabled || !this.supabase.anon) {
      const expectedPassword = this.config.get<string>('LOCAL_STAFF_PASSWORD') ?? 'password123';
      const secret = this.config.get<string>('LOCAL_JWT_SECRET') ?? 'navibiz-local-dev-secret';

      const profile = await this.prisma.profile.findUnique({ where: { email: dto.email } });
      if (profile) {
        if (dto.password !== expectedPassword) throw new UnauthorizedException('Email atau password salah.');
        const token = signLocalToken({ sub: profile.id, email: profile.email }, secret);
        return { token, user: this.staff(profile) };
      }

      const owner = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (owner && (owner.role === 'pemilik_umkm' || owner.role === 'calon_pemilik_umkm')) {
        const ownerPassword = this.config.get<string>('LOCAL_OWNER_PASSWORD') ?? expectedPassword;
        if (dto.password !== ownerPassword) throw new UnauthorizedException('Email atau password salah.');
        const token = signLocalToken({ sub: owner.id, email: owner.email }, secret);
        return this.ownerLogin(owner, token);
      }
      throw new UnauthorizedException('Email atau password salah.');
    }

    const { data, error } = await this.supabase.anon.auth.signInWithPassword({ email: dto.email, password: dto.password });
    if (error || !data.session || !data.user) throw new UnauthorizedException('Email atau password salah.');

    const profile = await this.prisma.profile.findUnique({ where: { id: data.user.id } });
    if (profile) return { token: data.session.access_token, user: this.staff(profile) };

    const owner = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (owner && (owner.role === 'pemilik_umkm' || owner.role === 'calon_pemilik_umkm')) {
      return this.ownerLogin(owner, data.session.access_token);
    }
    throw new ForbiddenException('Akun tidak terdaftar sebagai staf atau pemilik UMKM.');
  }

  async portalLogin(dto: LoginDto) {
    if (!this.supabase.enabled || !this.supabase.anon) {
      throw new UnauthorizedException('Login portal membutuhkan Supabase Auth.');
    }

    const { data, error } = await this.supabase.anon.auth.signInWithPassword({
      email: dto.email,
      password: dto.password,
    });
    if (error || !data.session || !data.user) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const token = data.session.access_token;
    const profile = await this.prisma.profile.findUnique({ where: { id: data.user.id } });
    if (profile) return { token, role: profile.role, user: this.staff(profile) };

    const owner = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (owner) {
      const role =
        owner.role === 'pemilik_umkm'
          ? 'pemilik_umkm'
          : owner.role === 'calon_pemilik_umkm'
            ? 'calon_pemilik'
            : 'konsumen';
      return {
        token,
        role,
        user: { id: owner.id, name: owner.name, email: owner.email, role },
      };
    }

    throw new ForbiddenException('Akun belum terdaftar di NaviBiz.');
  }

  async me(profile: Profile | null) {
    if (!profile) throw new ForbiddenException('Akun tidak terdaftar sebagai staf.');
    return this.staff(profile);
  }
}
