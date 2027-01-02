import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma, ReportCategory, ReportRole, ReportStatus, UserReport } from '@prisma/client';
import { logActivity } from '../common/helpers.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReportDto, ListReportsQueryDto, UpdateReportDto } from './reports.dto.js';
import { ReportMailService } from './report-mail.service.js';

@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: ReportMailService,
  ) {}

  private serialize(r: UserReport) {
    return {
      id: r.id,
      reporterRole: r.reporterRole,
      reporterName: r.reporterName,
      reporterEmail: r.reporterEmail,
      reporterPhone: r.reporterPhone,
      category: r.category,
      subject: r.subject,
      message: r.message,
      pageUrl: r.pageUrl,
      status: r.status,
      adminNote: r.adminNote,
      handledBy: r.handledBy,
      handledAt: r.handledAt ? r.handledAt.toISOString() : null,
      emailStatus: r.emailStatus,
      emailError: r.emailError,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };
  }

  async create(dto: CreateReportDto) {
    // Honeypot terisi: pura-pura sukses, jangan simpan.
    if (dto.website?.trim()) {
      return { id: null, status: 'new', emailStatus: 'pending', message: 'Laporan diterima.' };
    }

    const created = await this.prisma.userReport.create({
      data: {
        reporterRole: dto.reporterRole as ReportRole,
        reporterName: dto.reporterName.trim(),
        reporterEmail: dto.reporterEmail.trim().toLowerCase(),
        reporterPhone: dto.reporterPhone?.trim() || null,
        category: (dto.category ?? 'other') as ReportCategory,
        subject: dto.subject.trim(),
        message: dto.message.trim(),
        pageUrl: dto.pageUrl?.trim() || null,
      },
    });

    const outcome = await this.mail.notify(created);
    const saved = outcome.status === 'pending' && !outcome.error && created.emailStatus === 'pending'
      ? created
      : await this.prisma.userReport.update({
          where: { id: created.id },
          data: { emailStatus: outcome.status, emailError: outcome.error ?? null },
        });

    return {
      id: saved.id,
      status: saved.status,
      emailStatus: saved.emailStatus,
      message: 'Laporan diterima. Terima kasih sudah membantu NaviBiz.',
    };
  }

  private async list(q: ListReportsQueryDto, forceRole?: ReportRole) {
    const where: Prisma.UserReportWhereInput = {};
    if (forceRole) where.reporterRole = forceRole;
    else if (q.role !== 'all') where.reporterRole = q.role as ReportRole;
    if (q.status !== 'all') where.status = q.status as ReportStatus;
    if (q.category !== 'all') where.category = q.category as ReportCategory;

    const search = q.search.trim();
    if (search) {
      where.OR = [
        { subject: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
        { reporterName: { contains: search, mode: 'insensitive' } },
        { reporterEmail: { contains: search, mode: 'insensitive' } },
      ];
    }

    const base: Prisma.UserReportWhereInput = forceRole ? { reporterRole: forceRole } : {};
    const [items, total, grouped] = await Promise.all([
      this.prisma.userReport.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      this.prisma.userReport.count({ where }),
      this.prisma.userReport.groupBy({ by: ['status'], where: base, _count: { _all: true } }),
    ]);

    const summary = { new: 0, in_review: 0, resolved: 0, rejected: 0, total: 0 };
    for (const row of grouped) {
      summary[row.status] = row._count._all;
      summary.total += row._count._all;
    }

    return {
      items: items.map((r) => this.serialize(r)),
      total,
      page: q.page,
      pageSize: q.pageSize,
      summary,
    };
  }

  listAdmin(q: ListReportsQueryDto) {
    return this.list(q);
  }

  listGovernment(q: ListReportsQueryDto) {
    return this.list(q, 'pemilik_umkm');
  }

  private async update(id: string, dto: UpdateReportDto, actorId: string, forceRole?: ReportRole) {
    if (dto.status === undefined && dto.adminNote === undefined) {
      throw new BadRequestException('Tidak ada perubahan. Kirim status atau catatan.');
    }
    const existing = await this.prisma.userReport.findUnique({ where: { id } });
    if (!existing || (forceRole && existing.reporterRole !== forceRole)) {
      throw new NotFoundException('Laporan tidak ditemukan.');
    }

    const updated = await this.prisma.userReport.update({
      where: { id },
      data: {
        ...(dto.status !== undefined ? { status: dto.status as ReportStatus } : {}),
        ...(dto.adminNote !== undefined ? { adminNote: dto.adminNote.trim() || null } : {}),
        handledBy: actorId,
        handledAt: new Date(),
      },
    });

    await logActivity(
      this.prisma,
      actorId,
      `Laporan "${existing.subject}" diperbarui menjadi ${updated.status}`,
    );
    return this.serialize(updated);
  }

  updateAdmin(id: string, dto: UpdateReportDto, actorId: string) {
    return this.update(id, dto, actorId);
  }

  updateGovernment(id: string, dto: UpdateReportDto, actorId: string) {
    return this.update(id, dto, actorId, 'pemilik_umkm');
  }
}
