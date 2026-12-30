import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Entity `Ulasan` (SRS Modul 4 — rating & ulasan pesanan). */
@Entity('ulasan')
export class Ulasan {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  umkmId: string;

  @Column('text', { nullable: true })
  pesananId: string | null;

  @Column('text', { nullable: true })
  userId: string | null;

  @Column('text')
  authorName: string;

  @Column('text')
  authorColor: string;

  @Column('integer')
  rating: number;

  @Column('text')
  timeAgo: string;

  @Column('text')
  body: string;

  @Column('timestamptz')
  createdAt: Date;

  getRating(): number {
    return this.rating;
  }

  /** Finalisasi ulasan sebelum disimpan (dipanggil `PesananService.beriUlasan`). */
  kirim(): void {
    this.body = this.body.trim();
    this.timeAgo = 'Baru saja';
    this.createdAt = this.createdAt ?? new Date();
  }
}
