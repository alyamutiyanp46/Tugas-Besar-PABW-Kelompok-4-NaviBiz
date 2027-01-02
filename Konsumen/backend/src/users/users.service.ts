import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { newId } from '../common/utils/id.js';
import type { ProfileSettings, UserResponse } from '../common/types.js';
import { Favorite } from '../favorites/entities/favorite.entity.js';
import { Pesanan } from '../pesanan/entities/pesanan.entity.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import type { UpdateProfileDto } from './dto/update-profile.dto.js';
import type { UpdateSettingsDto } from './dto/update-settings.dto.js';
import { UserSettings } from './entities/user-settings.entity.js';
import { User } from './entities/user.entity.js';

const DEFAULT_SETTINGS: ProfileSettings = {
  pushOrderUpdates: true,
  darkMode: false,
  language: 'id',
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(UserSettings) private readonly settings: Repository<UserSettings>,
    @InjectRepository(Pesanan) private readonly orders: Repository<Pesanan>,
    @InjectRepository(Favorite) private readonly favorites: Repository<Favorite>,
    private readonly supabase: SupabaseService,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.users.findOne({ where: { id } });
    if (!user) {
      throw new UnauthorizedException('Akun tidak ditemukan. Silakan masuk kembali.');
    }
    return user;
  }

  findByEmail(email: string): Promise<User | null> {
    return this.users.findOne({ where: { email: email.trim().toLowerCase() } });
  }

  findByPhone(phone: string): Promise<User | null> {
    return this.users.findOne({ where: { phone } });
  }

  findByAuthUserId(authUserId: string): Promise<User | null> {
    return this.users.findOne({ where: { authUserId } });
  }

  /** Hubungkan akun lokal dengan akun Supabase Auth (auth.users.id). */
  async linkAuthUser(user: User, authUserId: string): Promise<User> {
    if (user.authUserId === authUserId) return user;
    user.authUserId = authUserId;
    return this.users.save(user);
  }

  async createUser(input: {
    name: string;
    email: string;
    phone: string;
    passwordHash: string;
    role?: User['role'];
    authUserId?: string | null;
  }): Promise<User> {
    const user: User = {
      id: newId('usr'),
      name: input.name,
      email: input.email,
      phone: input.phone,
      passwordHash: input.passwordHash,
      authUserId: input.authUserId ?? null,
      location: 'Lokasi belum diatur',
      avatarUrl: null,
      role: input.role ?? 'konsumen',
      rewardPoints: 0,
      createdAt: new Date(),
    };
    await this.users.save(user);
    await this.settings.save({ userId: user.id, ...DEFAULT_SETTINGS });
    return user;
  }

  /** Bentuk User yang dikirim ke frontend, lengkap dengan statistik terhitung. */
  async toUserResponse(user: User): Promise<UserResponse> {
    const [totalOrders, favorites] = await Promise.all([
      this.orders.count({ where: { userId: user.id } }),
      this.favorites.count({ where: { userId: user.id } }),
    ]);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      full_name: user.name,
      whatsapp_number: user.phone,
      location: user.location,
      avatarUrl: user.avatarUrl,
      role: user.role,
      stats: {
        totalOrders,
        favorites,
        rewardPoints: user.rewardPoints,
      },
    };
  }

  async getProfile(userId: string): Promise<UserResponse> {
    const user = await this.findById(userId);
    return this.toUserResponse(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<UserResponse> {
    const user = await this.findById(userId);
    const email = dto.email.trim().toLowerCase();
    const phone = dto.phone.trim();

    const fieldErrors: Record<string, string> = {};
    const emailOwner = await this.users.findOne({ where: { email } });
    if (emailOwner && emailOwner.id !== userId) {
      fieldErrors.email = 'Email sudah dipakai akun lain.';
    }
    const phoneOwner = await this.users.findOne({ where: { phone } });
    if (phoneOwner && phoneOwner.id !== userId) {
      fieldErrors.phone = 'Nomor HP sudah dipakai akun lain.';
    }
    if (Object.keys(fieldErrors).length > 0) {
      throw new ConflictException({
        message: 'Periksa kembali data profilmu.',
        fieldErrors,
      });
    }

    // Samakan identitas di Supabase Auth agar email login tidak beda dengan profil lokal.
    if (this.supabase.enabled && this.supabase.admin && user.authUserId) {
      const { error } = await this.supabase.admin.auth.admin.updateUserById(user.authUserId, {
        email,
        email_confirm: true,
        user_metadata: { name: dto.name.trim(), phone },
      });
      if (error) {
        throw new ConflictException({
          message: 'Gagal memperbarui email di Supabase Auth.',
          fieldErrors: { email: error.message },
        });
      }
    }

    user.name = dto.name.trim();
    user.email = email;
    user.phone = phone;
    user.location = dto.location.trim();
    if (dto.avatarUrl !== undefined) user.avatarUrl = dto.avatarUrl;
    await this.users.save(user);
    return this.toUserResponse(user);
  }

  async getSettings(userId: string): Promise<ProfileSettings> {
    await this.findById(userId);
    let settings = await this.settings.findOne({ where: { userId } });
    if (!settings) {
      settings = await this.settings.save({ userId, ...DEFAULT_SETTINGS });
    }
    return {
      pushOrderUpdates: settings.pushOrderUpdates,
      darkMode: settings.darkMode,
      language: settings.language,
    };
  }

  async updateSettings(userId: string, dto: UpdateSettingsDto): Promise<ProfileSettings> {
    const current = await this.getSettings(userId);
    const updated: ProfileSettings = {
      pushOrderUpdates: dto.pushOrderUpdates ?? current.pushOrderUpdates,
      darkMode: dto.darkMode ?? current.darkMode,
      language: dto.language ?? current.language,
    };
    await this.settings.save({ userId, ...updated });
    return updated;
  }
}
