import { BadRequestException, NotFoundException } from '@nestjs/common';
import { GovernmentService } from './government.service.js';

const user = { id: 'u1', role: 'pemilik_umkm', businessName: 'Toko A', status: 'pending' };
const doc = {
  id: 'd1', userId: 'u1', type: 'nib', number: '8120000000001', bankName: null, holderName: null,
  fileName: 'nib.pdf', filePath: null, status: 'pending', note: null, reviewedBy: null, reviewedAt: null,
};

function setup() {
  const prisma: any = {
    user: { findUnique: vi.fn().mockResolvedValue(user), update: vi.fn().mockResolvedValue({ ...user, status: 'verified' }) },
    businessLegalDocument: {
      findUnique: vi.fn().mockResolvedValue(doc),
      update: vi.fn().mockImplementation(async ({ data }: any) => ({ ...doc, ...data })),
      findMany: vi.fn().mockResolvedValue([]),
    },
    activityLog: { create: vi.fn().mockResolvedValue({}) },
    $transaction: vi.fn(async (cb: any) => cb(prisma)),
  };
  const service = new GovernmentService(prisma, { admin: null } as any);
  return { prisma, service };
}

describe('GovernmentService.verifyLegalDocument', () => {
  it('menolak keputusan rejected tanpa alasan', async () => {
    const { prisma, service } = setup();
    await expect(service.verifyLegalDocument('u1', 'nib', { decision: 'rejected', note: '   ' }, 'gov1'))
      .rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.businessLegalDocument.update).not.toHaveBeenCalled();
  });

  it('menolak dokumen yang tidak ada', async () => {
    const { prisma, service } = setup();
    prisma.businessLegalDocument.findUnique.mockResolvedValue(null);
    await expect(service.verifyLegalDocument('u1', 'nib', { decision: 'verified' }, 'gov1'))
      .rejects.toBeInstanceOf(NotFoundException);
  });

  it('verifikasi NIB mengubah status dokumen, akun pending, dan mencatat log', async () => {
    const { prisma, service } = setup();
    const result = await service.verifyLegalDocument('u1', 'nib', { decision: 'verified' }, 'gov1');
    expect(result.status).toBe('verified');
    expect(prisma.businessLegalDocument.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: 'verified', reviewedBy: 'gov1' }),
    }));
    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { status: 'verified' } });
  });

  it('verifikasi NIB menaikkan calon pemilik menjadi pemilik UMKM', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue({ ...user, role: 'calon_pemilik_umkm', status: 'verified' });
    await service.verifyLegalDocument('u1', 'nib', { decision: 'verified' }, 'gov1');
    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { role: 'pemilik_umkm' } });
    expect(prisma.activityLog.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ actorId: 'gov1', action: expect.stringContaining('NIB') }),
    }));
  });

  it('verifikasi dokumen non-NIB tidak mengubah status akun', async () => {
    const { prisma, service } = setup();
    prisma.businessLegalDocument.findUnique.mockResolvedValue({ ...doc, type: 'npwp' });
    const result = await service.verifyLegalDocument('u1', 'npwp', { decision: 'rejected', note: 'Nomor tidak terbaca' }, 'gov1');
    expect(result.status).toBe('rejected');
    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(prisma.activityLog.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: expect.stringContaining('Nomor tidak terbaca') }),
    }));
  });
});

describe('GovernmentService.businesses', () => {
  it('meringkas status legalitas per jenis dokumen', async () => {
    const { prisma, service } = setup();
    prisma.user.findMany = vi.fn().mockResolvedValue([{
      ...user,
      name: 'Rina', category: 'Kuliner', city: 'Bandung',
      legalDocuments: [
        { type: 'nib', status: 'pending' },
        { type: 'npwp', status: 'verified' },
      ],
    }]);
    const [item] = await service.businesses();
    expect(item.legalStatus).toEqual({ nib: 'pending', npwp: 'verified', rekening: null });
    expect(item.pendingDocs).toBe(1);
  });
});
