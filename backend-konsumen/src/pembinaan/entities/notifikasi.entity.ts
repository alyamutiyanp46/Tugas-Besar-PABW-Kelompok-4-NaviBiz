import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { NotificationCategory } from '../../common/types.js';

/** Entity `Notifikasi` (SRS Modul 4 — kategori, isi, lihatDetail). */
@Entity('notifikasi')
export class Notifikasi {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  userId: string;

  @Column('text')
  kategori: NotificationCategory;

  @Column('text')
  judul: string;

  @Column('text')
  isi: string;

  @Column('boolean', { default: false })
  dibaca: boolean;

  @Column('text', { nullable: true })
  aksiLabel: string | null;

  @Column('text', { nullable: true })
  aksiHref: string | null;

  @Column('text')
  ikon: string;

  @Column('timestamptz')
  createdAt: Date;

  /** `Notifikasi.getKategori()` pada Gambar 75. */
  getKategori(): NotificationCategory {
    return this.kategori;
  }

  /** Menandai notifikasi sudah dibaca saat detailnya dibuka. */
  lihatDetail(): void {
    this.dibaca = true;
  }
}
