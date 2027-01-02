import { Injectable, NotFoundException } from '@nestjs/common';
import type { ContentType } from '@prisma/client';
import { logActivity } from '../common/helpers.js';
import { GovernmentService } from '../government/government.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UmkmService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gov: GovernmentService,
  ) {}

  listTrainings() { return this.gov.listTrainings(); }
  listPrograms() { return this.gov.listPrograms(); }
  listAnnouncements() { return this.gov.listAnnouncements(); }

  private async recordAccess(contentType: ContentType, id: string, userId: string, title: string, label: string) {
    const where = { contentType_contentId_userId: { contentType, contentId: id, userId } };
    const existing = await this.prisma.access.findUnique({ where });
    if (existing) return { logged: true, counted: false };
    await this.prisma.access.create({ data: { contentType, contentId: id, userId } });
    await logActivity(this.prisma, userId, `${label} "${title}" diakses UMKM`);
    return { logged: true, counted: true };
  }

  async accessTraining(id: string, userId: string) {
    const training = await this.prisma.training.findUnique({ where: { id } });
    if (!training) throw new NotFoundException('Pelatihan tidak ditemukan.');
    return this.recordAccess('training', id, userId, training.title, 'Pelatihan');
  }

  async accessProgram(id: string, userId: string) {
    const program = await this.prisma.program.findUnique({ where: { id } });
    if (!program) throw new NotFoundException('Program pembinaan tidak ditemukan.');
    return this.recordAccess('program', id, userId, program.title, 'Program pembinaan');
  }
}
