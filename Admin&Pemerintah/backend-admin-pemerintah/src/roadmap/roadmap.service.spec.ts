import { BadRequestException } from '@nestjs/common';
import { RoadmapService } from './roadmap.service.js';

function setup(existing: any = null) {
  const prisma: any = {
    businessLegalDocument: {
      findMany: vi.fn().mockResolvedValue(existing ? [existing] : []),
      findUnique: vi.fn().mockResolvedValue(existing),
      create: vi.fn().mockImplementation(async ({ data }: any) => ({ id: 'd1', ...data })),
      update: vi.fn().mockImplementation(async ({ data }: any) => ({ ...existing, ...data })),
    },
  };
  const service = new RoadmapService(prisma, { admin: null } as any);
  return { prisma, service };
}

describe('RoadmapService.saveStage4', () => {
  it('menolak NIB yang bukan 13 digit', async () => {
    const { prisma, service } = setup();
    await expect(service.saveStage4('u1', { documents: [{ key: 'nib', number: '123' }] }))
      .rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.businessLegalDocument.create).not.toHaveBeenCalled();
  });

  it('membuat dokumen baru dengan status pending', async () => {
    const { prisma, service } = setup();
    await service.saveStage4('u1', { documents: [{ key: 'nib', number: '8120123456789' }] });
    expect(prisma.businessLegalDocument.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ userId: 'u1', type: 'nib', number: '8120123456789', status: 'pending' }),
    }));
  });

  it('mengubah nomor dokumen yang ditolak mengembalikan status ke pending', async () => {
    const existing = { id: 'd1', userId: 'u1', type: 'nib', number: '8120123456789', status: 'rejected', note: 'Salah', reviewedBy: 'gov1', reviewedAt: new Date(), fileName: null };
    const { prisma, service } = setup(existing);
    await service.saveStage4('u1', { documents: [{ key: 'nib', number: '8120123456780' }] });
    expect(prisma.businessLegalDocument.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ number: '8120123456780', status: 'pending', note: null, reviewedBy: null, reviewedAt: null }),
    }));
  });

  it('menolak upload tanpa file atau dengan isi file palsu', async () => {
    const { service } = setup();
    await expect(service.uploadLegalProof('u1', 'nib', undefined)).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.uploadLegalProof('u1', 'nib', {
      originalname: 'nib.pdf', mimetype: 'application/pdf', buffer: Buffer.from('bukan pdf'),
    })).rejects.toThrow('Isi file tidak sesuai');
  });

  it('tidak mengubah dokumen terverifikasi bila datanya sama', async () => {
    const existing = { id: 'd1', userId: 'u1', type: 'nib', number: '8120123456789', status: 'verified', note: null, reviewedBy: 'gov1', reviewedAt: new Date(), fileName: null };
    const { prisma, service } = setup(existing);
    await service.saveStage4('u1', { documents: [{ key: 'nib', number: '8120123456789' }] });
    expect(prisma.businessLegalDocument.update).not.toHaveBeenCalled();
  });
});
