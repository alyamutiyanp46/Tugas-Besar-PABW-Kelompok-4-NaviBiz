import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, User, UserStatus } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { CATEGORIES, formatDateId, logActivity, timeAgo, toApiRole, toDateOnly, toDbRole } from '../common/helpers.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import {
  CreateAnnouncementDto, ListBusinessesQueryDto, ListUsersQueryDto, ReportQueryDto,
  SaveSettingsDto, UpdateBusinessDto, UpdateServiceInfoDto, UpdateUserDto, UpdateUserStatusDto,
} from './admin.dto.js';

export type UploadedImage = { originalname: string; mimetype: string; buffer: Buffer };

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
  ) {}

  private serializeUser(u: User) {
    return {
      id: u.id, name: u.name, role: toApiRole(u.role), businessName: u.businessName, category: u.category,
      city: u.city, phone: u.phone, email: u.email, status: u.status,
      joinedAt: toDateOnly(u.joinedAt), productCount: u.productCount,
    };
  }

  private async log(actorId: string | null, action: string) {
    await logActivity(this.prisma, actorId, action);
  }

  private bucketByDay(startUtc: Date, dates: Date[], days: number) {
    return Array.from({ length: days }, (_, i) => {
      const day = new Date(startUtc.getTime() + i * 86400000);
      const next = new Date(day.getTime() + 86400000);
      const label = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' }).format(day);
      return { label, value: dates.filter((d) => d >= day && d < next).length };
    });
  }

  async dashboard() {
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6));
    const [totalUsers, pendingVerification, activeBusinesses, pendingBusinesses, serviceInfoCount, recentUsers, logs, latestUsers] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { status: 'pending' } }),
      this.prisma.user.count({ where: { role: 'pemilik_umkm', status: 'verified' } }),
      this.prisma.user.count({ where: { role: 'pemilik_umkm', status: 'pending' } }),
      this.prisma.serviceInfo.count(),
      this.prisma.user.findMany({ where: { joinedAt: { gte: start } }, select: { joinedAt: true } }),
      this.prisma.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      this.prisma.user.findMany({ orderBy: { joinedAt: 'desc' }, take: 5 }),
    ]);
    return {
      totalUsers, pendingVerification, activeBusinesses, pendingBusinesses, serviceInfoCount,
      registrationTrend: this.bucketByDay(start, recentUsers.map((u) => u.joinedAt), 7),
      recentActivity: logs.map((l) => ({ id: l.id, text: l.action, time: timeAgo(l.createdAt) })),
      latestUsers: latestUsers.map((u) => ({ id: u.id, name: u.name, role: toApiRole(u.role), status: u.status })),
    };
  }

  async listUsers(q: ListUsersQueryDto) {
    const where: Prisma.UserWhereInput = {};
    if (q.role !== 'all') {
      const dbRole = toDbRole(q.role);
      if (!dbRole) throw new BadRequestException('Role tidak valid.');
      where.role = dbRole;
    }
    if (q.status !== 'all') where.status = q.status as UserStatus;
    const search = q.search.trim();
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { businessName: { contains: search, mode: 'insensitive' } },
      ];
    }
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({ where, orderBy: { joinedAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }),
      this.prisma.user.count({ where }),
    ]);
    return { items: items.map((u) => this.serializeUser(u)), total, page: q.page, pageSize: q.pageSize };
  }

  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, include: { legalDocuments: { orderBy: { createdAt: 'asc' } } } });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan.');
    const legalDocuments = user.legalDocuments.map((doc) => ({
      type: doc.type, number: doc.number, bankName: doc.bankName, holderName: doc.holderName,
      fileName: doc.fileName, status: doc.status, note: doc.note,
      reviewedAt: doc.reviewedAt ? doc.reviewedAt.toISOString() : null,
    }));
    return { ...this.serializeUser(user), legalDocuments };
  }

  async updateUserStatus(id: string, dto: UpdateUserStatusDto, actorId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan.');
    const updated = await this.prisma.user.update({ where: { id }, data: { status: dto.status as UserStatus } });
    const suffix = dto.reason?.trim() ? ` (alasan: ${dto.reason.trim()})` : '';
    await this.log(actorId, `Status pengguna ${user.name} diubah menjadi ${dto.status}${suffix}`);
    return this.serializeUser(updated);
  }

  async updateUser(id: string, dto: UpdateUserDto, actorId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan.');
    try {
      const updated = await this.prisma.user.update({ where: { id }, data: { ...dto } });
      await this.log(actorId, `Data pengguna ${updated.name} diperbarui`);
      return this.serializeUser(updated);
    } catch (e) {
      if ((e as { code?: string })?.code === 'P2002') {
        throw new ConflictException('Email sudah dipakai pengguna lain.');
      }
      throw e;
    }
  }

  async report(period: 'daily' | 'weekly' | 'monthly') {
    const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    let userTrend: { label: string; value: number }[] = [];

    if (period === 'daily') {
      const users = await this.prisma.user.findMany({ where: { joinedAt: { gte: today } }, select: { joinedAt: true } });
      userTrend = Array.from({ length: 6 }, (_, i) => {
        const from = new Date(today.getTime() + i * 4 * 3600000);
        const to = new Date(from.getTime() + 4 * 3600000);
        return { label: String(i * 4).padStart(2, '0'), value: users.filter((u) => u.joinedAt >= from && u.joinedAt < to).length };
      });
    } else if (period === 'weekly') {
      const start = new Date(today.getTime() - 6 * 86400000);
      const users = await this.prisma.user.findMany({ where: { joinedAt: { gte: start } }, select: { joinedAt: true } });
      userTrend = this.bucketByDay(start, users.map((u) => u.joinedAt), 7);
    } else {
      const start = new Date(today.getTime() - 27 * 86400000);
      const users = await this.prisma.user.findMany({ where: { joinedAt: { gte: start } }, select: { joinedAt: true } });
      userTrend = Array.from({ length: 4 }, (_, i) => {
        const from = new Date(start.getTime() + i * 7 * 86400000);
        const to = new Date(from.getTime() + 7 * 86400000);
        return { label: `M${i + 1}`, value: users.filter((u) => u.joinedAt >= from && u.joinedAt < to).length };
      });
    }

    const businessUsers = await this.prisma.user.findMany({ where: { role: 'pemilik_umkm' }, select: { status: true, category: true } });
    return {
      period,
      newUsers: userTrend.reduce((a, b) => a + b.value, 0),
      registeredBusinesses: businessUsers.length,
      pendingVerification: businessUsers.filter((u) => u.status === 'pending').length,
      verifiedBusinesses: businessUsers.filter((u) => u.status === 'verified').length,
      userTrend,
      businessesByCategory: CATEGORIES.map((label) => ({ label, value: businessUsers.filter((u) => u.category === label).length })),
    };
  }

  async listBusinesses(q: ListBusinessesQueryDto) {
    const where: Prisma.UserWhereInput = { role: 'pemilik_umkm' };
    if (q.category !== 'all') where.category = q.category;
    if (q.city !== 'all') where.city = q.city;
    const search = q.search.trim();
    if (search) {
      where.OR = [
        { businessName: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
      ];
    }
    const users = await this.prisma.user.findMany({ where, orderBy: { businessName: 'asc' } });
    return users.map((u) => this.serializeUser(u));
  }

  async updateBusiness(id: string, dto: UpdateBusinessDto, actorId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || user.role !== 'pemilik_umkm') throw new NotFoundException('Data UMKM tidak ditemukan.');
    const updated = await this.prisma.user.update({ where: { id }, data: { ...dto } });
    await this.log(actorId, `Data UMKM ${updated.businessName} diperbarui`);
    return this.serializeUser(updated);
  }

  async listServiceInfo() {
    const items = await this.prisma.serviceInfo.findMany({ orderBy: { createdAt: 'asc' } });
    return items.map((i) => ({ id: i.id, title: i.title, description: i.description }));
  }

  async updateServiceInfo(id: string, dto: UpdateServiceInfoDto, actorId: string) {
    const existing = await this.prisma.serviceInfo.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Informasi layanan tidak ditemukan.');
    const updated = await this.prisma.serviceInfo.update({ where: { id }, data: { ...dto } });
    await this.log(actorId, `Informasi layanan ${updated.title} diperbarui`);
    return { id: updated.id, title: updated.title, description: updated.description };
  }

  async listActivityLogs() {
    const logs = await this.prisma.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 30 });
    return logs.map((l) => ({ id: l.id, action: l.action, time: timeAgo(l.createdAt) }));
  }

  private serializeSettings(row: { notifyVerification: boolean; notifyReports: boolean; notifyEmail: boolean; twoFactor: boolean }) {
    return { notifyVerification: row.notifyVerification, notifyReports: row.notifyReports, notifyEmail: row.notifyEmail, twoFactor: row.twoFactor };
  }

  async getSettings(userId: string) {
    const row = await this.prisma.userSettings.upsert({ where: { userId }, update: {}, create: { userId } });
    return this.serializeSettings(row);
  }

  async saveSettings(userId: string, dto: SaveSettingsDto) {
    const row = await this.prisma.userSettings.upsert({
      where: { userId },
      update: { ...dto },
      create: {
        userId,
        notifyVerification: dto.notifyVerification ?? true,
        notifyReports: dto.notifyReports ?? true,
        notifyEmail: dto.notifyEmail ?? false,
        twoFactor: dto.twoFactor ?? false,
      },
    });
    return this.serializeSettings(row);
  }

  async createAnnouncement(dto: CreateAnnouncementDto, file: UploadedImage | undefined, actorId: string) {
    let imageUrl: string | null = null;
    if (file) {
      if (!this.supabase.admin) throw new BadRequestException('Upload gambar membutuhkan Supabase Storage.');
      const ext = file.originalname.split('.').pop() || 'jpg';
      const path = `${randomUUID()}.${ext}`;
      const bucket = this.supabase.admin.storage.from('announcements');
      const { error } = await bucket.upload(path, file.buffer, { contentType: file.mimetype });
      if (error) throw new BadRequestException(`Gagal upload gambar: ${error.message}`);
      imageUrl = bucket.getPublicUrl(path).data.publicUrl;
    }
    const item = await this.prisma.announcement.create({
      data: { title: dto.title, description: dto.body, imageUrl, createdBy: actorId },
    });
    await this.log(actorId, `Pengumuman "${item.title}" dibuat`);
    return { id: item.id, title: item.title, description: item.description, imageUrl: item.imageUrl, date: formatDateId(item.publishedAt) };
  }
}
