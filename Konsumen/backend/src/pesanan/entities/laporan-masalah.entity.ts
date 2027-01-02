import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { ReportStatus } from '../../common/types.js';

/** Entity `LaporanMasalah` (SRS Modul 4 — uraian, solusi, kirim, proses). */
@Entity('laporan_masalah')
export class LaporanMasalah {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  pesananId: string;

  @Column('text')
  userId: string;

  @Column('text')
  umkmId: string;

  @Column('text')
  uraian: string;

  @Column('text')
  status: ReportStatus;

  @Column('text', { nullable: true })
  solusi: string | null;

  @Column('timestamptz')
  createdAt: Date;

  @Column('timestamptz', { nullable: true })
  processedAt: Date | null;

  kirim(): void {
    this.status = 'diproses';
    this.createdAt = this.createdAt ?? new Date();
  }

  /** Memproses laporan dan memberikan solusi kepada konsumen. */
  proses(solusi?: string): string {
    this.solusi =
      solusi?.trim() ||
      'Laporan Anda telah kami terima. Tim NaviBiz akan meninjau dan menghubungi Anda melalui WhatsApp dalam 1x24 jam.';
    this.status = 'selesai';
    this.processedAt = new Date();
    return this.solusi;
  }
}
