import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Entity `InformasiPembinaan` (SRS Modul 4 / Gambar 75 — judul, jenis, isi). */
@Entity('informasi_pembinaan')
export class InformasiPembinaan {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  judul: string;

  /** pelatihan | program | pengumuman */
  @Column('text')
  jenis: string;

  @Column('text')
  isi: string;

  @Column('text', { nullable: true })
  tanggal: string | null;

  @Column('text', { default: 'draft' })
  status: 'draft' | 'terbit';

  @Column('text', { nullable: true })
  dibuatOleh: string | null;

  @Column('timestamptz')
  createdAt: Date;

  /** `InformasiPembinaan.getJudul()` pada Gambar 75. */
  getJudul(): string {
    return this.judul;
  }

  terbitkan(): void {
    this.status = 'terbit';
  }
}
