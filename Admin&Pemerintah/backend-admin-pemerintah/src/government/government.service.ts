import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Announcement, BusinessLegalDocument, LegalDocType, Program, Training } from '@prisma/client';
import { CATEGORIES, formatDateId, logActivity, parseDateOnly, timeAgo, toDateOnly } from '../common/helpers.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import {
  AnnouncementDto, CreateTrainingDto, ProgramDto, UpdateAnnouncementDto, UpdateProgramDto, UpdateTrainingDto,
  VerifyLegalDocDto,
} from './government.dto.js';

export const LEGAL_DOC_BUCKET = 'legal-proofs';
export const LEGAL_DOC_LABEL: Record<LegalDocType, string> = { nib: 'NIB', npwp: 'NPWP', rekening: 'Rekening bank' };

@Injectable()
export class GovernmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
  ) {}

  private async trainingCounts() {
    const rows = await this.prisma.access.groupBy({ by: ['contentId'], where: { contentType: 'training' }, _count: { _all: true } });
    return new Map(rows.map((r) => [r.contentId, r._count._all]));
  }

  private async programCounts() {
    const rows = await this.prisma.access.groupBy({ by: ['contentId'], where: { contentType: 'program' }, _count: { _all: true } });
    return new Map(rows.map((r) => [r.contentId, r._count._all]));
  }

  private serializeTraining(t: Training, accessCount: number) {
    return { id: t.id, title: t.title, description: t.description, date: toDateOnly(t.eventDate), accessCount };
  }

  private serializeProgram(p: Program, accessCount: number) {
    return { id: p.id, title: p.title, description: p.description, date: formatDateId(p.createdAt), accessCount };
  }

  private serializeAnnouncement(a: Announcement) {
    return { id: a.id, title: a.title, description: a.description, date: formatDateId(a.publishedAt) };
  }

  private async signedFileUrl(filePath: string | null) {
    if (!filePath || !this.supabase.admin) return null;
    const { data, error } = await this.supabase.admin.storage.from(LEGAL_DOC_BUCKET).createSignedUrl(filePath, 600);
    return error ? null : data.signedUrl;
  }

  private async serializeLegalDoc(d: BusinessLegalDocument) {
    return {
      id: d.id,
      type: d.type,
      number: d.number,
      bankName: d.bankName,
      holderName: d.holderName,
      fileName: d.fileName,
      fileUrl: await this.signedFileUrl(d.filePath),
      status: d.status,
      note: d.note,
      reviewedBy: d.reviewedBy,
      reviewedAt: d.reviewedAt ? d.reviewedAt.toISOString() : null,
    };
  }

  async dashboard() {
    const [totalBusinesses, verifiedBusinesses, activeTrainings, activePrograms, totalAccesses, businessUsers, logs, pendingDocuments, rejectedDocuments] = await Promise.all([
      this.prisma.user.count({ where: { role: 'pemilik_umkm' } }),
      this.prisma.user.count({ where: { role: 'pemilik_umkm', status: 'verified' } }),
      this.prisma.training.count(),
      this.prisma.program.count(),
      this.prisma.access.count(),
      this.prisma.user.findMany({ where: { role: 'pemilik_umkm' }, select: { category: true } }),
      this.prisma.activityLog.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      this.prisma.businessLegalDocument.count({ where: { status: 'pending' } }),
      this.prisma.businessLegalDocument.count({ where: { status: 'rejected' } }),
    ]);
    return {
      totalBusinesses, verifiedBusinesses, businessOwners: totalBusinesses, activeTrainings, activePrograms, totalAccesses,
      pendingDocuments, rejectedDocuments,
      businessesByCategory: CATEGORIES.map((label) => ({ label, value: businessUsers.filter((u) => u.category === label).length })),
      recentActivity: logs.map((l) => ({ id: l.id, text: l.action, time: timeAgo(l.createdAt) })),
    };
  }

  async businesses() {
    const users = await this.prisma.user.findMany({
      where: { role: 'pemilik_umkm' },
      orderBy: { businessName: 'asc' },
      include: { legalDocuments: { select: { type: true, status: true } } },
    });
    return users.map((u) => {
      const legalStatus: Record<LegalDocType, string | null> = { nib: null, npwp: null, rekening: null };
      for (const doc of u.legalDocuments) legalStatus[doc.type] = doc.status;
      const pendingDocs = u.legalDocuments.filter((doc) => doc.status === 'pending').length;
      return {
        id: u.id, businessName: u.businessName, ownerName: u.name, category: u.category, city: u.city, status: u.status,
        legalStatus, pendingDocs,
      };
    });
  }

  async businessDetail(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { legalDocuments: { orderBy: { createdAt: 'asc' } } },
    });
    if (!user || user.role !== 'pemilik_umkm') throw new NotFoundException('Data UMKM tidak ditemukan.');
    const legalDocuments = await Promise.all(user.legalDocuments.map((doc) => this.serializeLegalDoc(doc)));
    return {
      id: user.id, businessName: user.businessName, ownerName: user.name, name: user.name, email: user.email,
      phone: user.phone, category: user.category, city: user.city, status: user.status, joinedAt: toDateOnly(user.joinedAt),
      legalDocuments,
    };
  }

  async verifyLegalDocument(id: string, type: LegalDocType, dto: VerifyLegalDocDto, actorId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user || (user.role !== 'pemilik_umkm' && user.role !== 'calon_pemilik_umkm')) {
      throw new NotFoundException('Data UMKM tidak ditemukan.');
    }

    const doc = await this.prisma.businessLegalDocument.findUnique({ where: { userId_type: { userId: id, type } } });
    if (!doc) throw new NotFoundException('Dokumen tidak ditemukan.');

    const note = dto.note?.trim() || null;
    if (dto.decision === 'rejected' && !note) {
      throw new BadRequestException('Alasan penolakan wajib diisi.');
    }

    const label = LEGAL_DOC_LABEL[type];
    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.businessLegalDocument.update({
        where: { id: doc.id },
        data: { status: dto.decision, note, reviewedBy: actorId, reviewedAt: new Date() },
      });
      if (type === 'nib' && dto.decision === 'verified') {
        const data: { status?: 'verified'; role?: 'pemilik_umkm' } = {};
        if (user.status === 'pending') data.status = 'verified';
        if (user.role === 'calon_pemilik_umkm') data.role = 'pemilik_umkm';
        if (Object.keys(data).length) await tx.user.update({ where: { id }, data });
      }
      const action = dto.decision === 'verified'
        ? `Dokumen ${label} ${user.businessName} diverifikasi`
        : `Dokumen ${label} ${user.businessName} ditolak (alasan: ${note})`;
      await tx.activityLog.create({ data: { actorId, action } });
      return saved;
    });
    return this.serializeLegalDoc(updated);
  }

  async listTrainings() {
    const [items, counts] = await Promise.all([this.prisma.training.findMany({ orderBy: { eventDate: 'asc' } }), this.trainingCounts()]);
    return items.map((t) => this.serializeTraining(t, counts.get(t.id) ?? 0));
  }

  async createTraining(dto: CreateTrainingDto, actorId: string) {
    const t = await this.prisma.training.create({
      data: { title: dto.title, description: dto.description, eventDate: parseDateOnly(dto.date), createdBy: actorId },
    });
    await logActivity(this.prisma, actorId, `Pelatihan "${t.title}" ditambahkan`);
    return this.serializeTraining(t, 0);
  }

  async updateTraining(id: string, dto: UpdateTrainingDto) {
    const existing = await this.prisma.training.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Pelatihan tidak ditemukan.');
    const t = await this.prisma.training.update({
      where: { id },
      data: { title: dto.title, description: dto.description, ...(dto.date ? { eventDate: parseDateOnly(dto.date) } : {}) },
    });
    const counts = await this.trainingCounts();
    return this.serializeTraining(t, counts.get(t.id) ?? 0);
  }

  async deleteTraining(id: string) {
    const existing = await this.prisma.training.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Pelatihan tidak ditemukan.');
    await this.prisma.$transaction([
      this.prisma.access.deleteMany({ where: { contentType: 'training', contentId: id } }),
      this.prisma.training.delete({ where: { id } }),
    ]);
    return { success: true };
  }

  async listPrograms() {
    const [items, counts] = await Promise.all([this.prisma.program.findMany({ orderBy: { createdAt: 'asc' } }), this.programCounts()]);
    return items.map((p) => this.serializeProgram(p, counts.get(p.id) ?? 0));
  }

  async createProgram(dto: ProgramDto, actorId: string) {
    const p = await this.prisma.program.create({
      data: { title: dto.title, description: dto.description, createdBy: actorId },
    });
    await logActivity(this.prisma, actorId, `Program pembinaan "${p.title}" dibuat`);
    return this.serializeProgram(p, 0);
  }

  async updateProgram(id: string, dto: UpdateProgramDto) {
    const existing = await this.prisma.program.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Program pembinaan tidak ditemukan.');
    const p = await this.prisma.program.update({ where: { id }, data: { ...dto } });
    const counts = await this.programCounts();
    return this.serializeProgram(p, counts.get(p.id) ?? 0);
  }

  async deleteProgram(id: string) {
    const existing = await this.prisma.program.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Program pembinaan tidak ditemukan.');
    await this.prisma.$transaction([
      this.prisma.access.deleteMany({ where: { contentType: 'program', contentId: id } }),
      this.prisma.program.delete({ where: { id } }),
    ]);
    return { success: true };
  }

  async listAnnouncements() {
    const items = await this.prisma.announcement.findMany({ orderBy: { publishedAt: 'desc' } });
    return items.map((a) => this.serializeAnnouncement(a));
  }

  async createAnnouncement(dto: AnnouncementDto, actorId: string) {
    const a = await this.prisma.announcement.create({
      data: { title: dto.title, description: dto.description, createdBy: actorId },
    });
    await logActivity(this.prisma, actorId, `Pengumuman "${a.title}" diterbitkan`);
    return this.serializeAnnouncement(a);
  }

  async updateAnnouncement(id: string, dto: UpdateAnnouncementDto) {
    const existing = await this.prisma.announcement.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Pengumuman tidak ditemukan.');
    const a = await this.prisma.announcement.update({ where: { id }, data: { ...dto } });
    return this.serializeAnnouncement(a);
  }

  async deleteAnnouncement(id: string) {
    const existing = await this.prisma.announcement.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Pengumuman tidak ditemukan.');
    await this.prisma.announcement.delete({ where: { id } });
    return { success: true };
  }

  async accessSummary() {
    const [trainings, programs, tCounts, pCounts] = await Promise.all([
      this.prisma.training.findMany({ orderBy: { eventDate: 'asc' } }),
      this.prisma.program.findMany({ orderBy: { createdAt: 'asc' } }),
      this.trainingCounts(),
      this.programCounts(),
    ]);
    return [
      ...trainings.map((t) => ({ id: t.id, title: t.title, accessCount: tCounts.get(t.id) ?? 0, type: 'Pelatihan' })),
      ...programs.map((p) => ({ id: p.id, title: p.title, accessCount: pCounts.get(p.id) ?? 0, type: 'Pembinaan' })),
    ];
  }
}
