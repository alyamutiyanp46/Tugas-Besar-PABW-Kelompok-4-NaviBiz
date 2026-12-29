import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Entity `AksesPembinaan` (SRS Modul 4 / Gambar 75 — waktuAkses, catatAkses). */
@Entity('akses_pembinaan')
export class AksesPembinaan {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  informasiId: string;

  @Column('text')
  userId: string;

  @Column('text', { nullable: true })
  umkmId: string | null;

  @Column('timestamptz')
  waktuAkses: Date;

  catatAkses(): void {
    this.waktuAkses = new Date();
  }

  /** `AksesPembinaan.getWaktuAkses()` pada Gambar 75. */
  getWaktuAkses(): Date {
    return this.waktuAkses;
  }

  /** Satu baris AksesPembinaan mewakili satu kunjungan UMKM. */
  getJumlahAkses(): number {
    return this.waktuAkses ? 1 : 0;
  }
}
