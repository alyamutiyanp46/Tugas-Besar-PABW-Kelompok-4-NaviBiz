import { BadRequestException, Injectable } from '@nestjs/common';
import type { BusinessLegalDocument, LegalDocType } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { LEGAL_DOC_BUCKET } from '../government/government.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SupabaseService } from '../supabase/supabase.service.js';
import type { LegalDocInputDto, SaveStage4Dto } from './roadmap.dto.js';

type DocTemplate = {
  key: LegalDocType;
  title: string;
  subtitle: string;
  prioritas: string;
  portalUrl: string;
  portalLabel: string;
  notes: string;
  steps?: { label: string; status: string }[];
};

const TEMPLATES: DocTemplate[] = [
  {
    key: 'nib',
    title: 'NIB (Nomor Induk Berusaha)',
    subtitle: 'Izin dasar usaha melalui OSS RBA',
    prioritas: 'Utama',
    portalUrl: 'https://oss.go.id/',
    portalLabel: 'Lanjut ke Portal OSS',
    notes: 'Lengkapi data lokasi usaha sebelum menerbitkan sertifikat NIB.',
    steps: [
      { label: 'Pendaftaran Akun OSS', status: 'done' },
      { label: 'Verifikasi Data Profil', status: 'done' },
      { label: 'Input Data Usaha & Lokasi', status: 'active' },
      { label: 'Penerbitan Sertifikat NIB', status: 'pending' },
    ],
  },
  {
    key: 'npwp',
    title: 'NPWP Badan/Pribadi',
    subtitle: 'Dokumen pajak usaha',
    prioritas: 'Pendukung',
    portalUrl: 'https://ereg.pajak.go.id/',
    portalLabel: 'Buka Portal Pajak',
    notes: 'Gunakan NIK yang sudah terpadankan sebagai NPWP pribadi untuk usaha mikro.',
  },
  {
    key: 'rekening',
    title: 'Rekening Bisnis',
    subtitle: 'Efisienkan pembukuan Anda',
    prioritas: 'Pendukung',
    portalUrl: '',
    portalLabel: '',
    notes: 'Pisahkan rekening pribadi dan usaha agar arus kas mudah dicatat.',
  },
];

const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png'];
export type UploadedDoc = { originalname: string; mimetype: string; buffer: Buffer };

function hasValidSignature(mimetype: string, buffer: Buffer) {
  if (mimetype === 'application/pdf') return buffer.subarray(0, 4).toString('latin1') === '%PDF';
  if (mimetype === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimetype === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return false;
}

@Injectable()
export class RoadmapService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly supabase: SupabaseService,
  ) {}

  private serializeDoc(template: DocTemplate, doc: BusinessLegalDocument | undefined) {
    const hasData = !!doc && (!!doc.number || !!doc.fileName);
    const status = doc?.status === 'verified' ? 'Selesai' : hasData ? 'On Progres' : 'Belum diajukan';
    return {
      ...template,
      status,
      fileName: doc?.fileName ?? null,
      number: doc?.number ?? '',
      bankName: doc?.bankName ?? '',
      holderName: doc?.holderName ?? '',
      verificationStatus: doc?.status ?? null,
      verificationNote: doc?.note ?? null,
      reviewedAt: doc?.reviewedAt ? doc.reviewedAt.toISOString() : null,
    };
  }

  async getStage4(userId: string) {
    const docs = await this.prisma.businessLegalDocument.findMany({ where: { userId } });
    const byType = new Map(docs.map((doc) => [doc.type, doc]));
    return TEMPLATES.map((template) => this.serializeDoc(template, byType.get(template.key)));
  }

  private sameValue(existing: BusinessLegalDocument, input: LegalDocInputDto) {
    const number = input.number?.trim() ?? '';
    if (existing.type === 'rekening') {
      return existing.number === number
        && (existing.bankName ?? '') === (input.bankName?.trim() ?? '')
        && (existing.holderName ?? '') === (input.holderName?.trim() ?? '')
        && (existing.fileName ?? '') === (input.fileName?.trim() ?? '');
    }
    return existing.number === number && (existing.fileName ?? '') === (input.fileName?.trim() ?? '');
  }

  async saveStage4(userId: string, dto: SaveStage4Dto) {
    const allowed = new Set<string>(TEMPLATES.map((t) => t.key));
    for (const input of dto.documents) {
      if (!allowed.has(input.key)) continue;
      const type = input.key as LegalDocType;
      const number = input.number?.trim() ?? '';
      const bankName = type === 'rekening' ? (input.bankName?.trim() ?? '') || null : null;
      const holderName = type === 'rekening' ? (input.holderName?.trim() ?? '') || null : null;
      const fileName = input.fileName?.trim() || null;

      if (number && type === 'nib' && !/^\d{13}$/.test(number)) {
        throw new BadRequestException('Nomor NIB harus 13 digit angka.');
      }
      if (number && type === 'npwp' && !/^\d{15,16}$/.test(number.replace(/\D/g, ''))) {
        throw new BadRequestException('Nomor NPWP harus 15 atau 16 digit angka.');
      }
      if (number && type === 'rekening' && !/^\d{5,20}$/.test(number)) {
        throw new BadRequestException('Nomor rekening harus 5-20 digit angka.');
      }
      if (type === 'rekening' && !!number !== !!bankName) {
        throw new BadRequestException('Bank dan nomor rekening wajib diisi bersamaan.');
      }

      const existing = await this.prisma.businessLegalDocument.findUnique({ where: { userId_type: { userId, type } } });
      if (!existing && !number && !fileName) continue;

      if (!existing) {
        await this.prisma.businessLegalDocument.create({
          data: { userId, type, number, bankName, holderName, fileName, status: 'pending' },
        });
        continue;
      }

      if (this.sameValue(existing, input)) continue;

      await this.prisma.businessLegalDocument.update({
        where: { id: existing.id },
        data: {
          number, bankName, holderName, fileName:
            fileName ?? existing.fileName,
          status: 'pending', note: null, reviewedBy: null, reviewedAt: null,
        },
      });
    }
    return this.getStage4(userId);
  }

  async uploadLegalProof(userId: string, docKey: 'nib' | 'npwp' | 'rekening', file: UploadedDoc | undefined) {
    if (!file) throw new BadRequestException('File bukti wajib diunggah.');
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      throw new BadRequestException('File harus berupa PDF, JPG, atau PNG.');
    }
    if (!hasValidSignature(file.mimetype, file.buffer)) {
      throw new BadRequestException('Isi file tidak sesuai dengan format PDF, JPG, atau PNG.');
    }
    if (!this.supabase.admin) {
      throw new BadRequestException('Upload dokumen membutuhkan Supabase Storage.');
    }

    const existing = await this.prisma.businessLegalDocument.findUnique({ where: { userId_type: { userId, type: docKey } } });

    const storage = this.supabase.admin.storage;
    const { error: bucketError } = await storage.getBucket(LEGAL_DOC_BUCKET);
    if (bucketError) {
      await storage.createBucket(LEGAL_DOC_BUCKET, { public: false }).catch(() => undefined);
    }

    const ext = file.originalname.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';
    const filePath = `${userId}/${docKey}-${randomUUID()}.${ext}`;
    const bucket = storage.from(LEGAL_DOC_BUCKET);
    const { error } = await bucket.upload(filePath, file.buffer, { contentType: file.mimetype });
    if (error) throw new BadRequestException(`Gagal upload dokumen: ${error.message}`);

    if (existing?.filePath && existing.filePath !== filePath) {
      await bucket.remove([existing.filePath]).catch(() => undefined);
    }

    if (existing) {
      await this.prisma.businessLegalDocument.update({
        where: { id: existing.id },
        data: { fileName: file.originalname, filePath, status: 'pending', note: null, reviewedBy: null, reviewedAt: null },
      });
    } else {
      await this.prisma.businessLegalDocument.create({
        data: { userId, type: docKey, number: '', fileName: file.originalname, filePath, status: 'pending' },
      });
    }

    return { docKey, fileName: file.originalname, documents: await this.getStage4(userId) };
  }
}
