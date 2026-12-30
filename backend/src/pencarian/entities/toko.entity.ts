import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Entity `Toko` (SRS Modul 4 — sequence diagram Pencarian dan Detail UMKM). */
@Entity('toko')
export class Toko {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  name: string;

  @Column('text')
  category: string;

  @Column('float')
  rating: number;

  @Column('integer')
  reviewCount: number;

  @Column('float')
  distanceKm: number;

  @Column('text')
  area: string;

  @Column('text')
  address: string;

  @Column('boolean')
  openNow: boolean;

  @Column('text')
  hours: string;

  @Column('text')
  phone: string;

  @Column('text')
  priceRange: string;

  @Column({ type: 'simple-json' })
  tags: string[];

  @Column('text')
  description: string;

  @Column('text')
  imageIcon: string;

  @Column('text')
  accent: string;

  /** Diisi bila Toko ini dibuat dari toko milik akun Pemilik UMKM. */
  @Column('text', { nullable: true })
  ownerUserId: string | null;

  getNama(): string {
    return this.name;
  }

  getLokasi(): string {
    return this.address || this.area;
  }

  getJamOperasional(): string {
    return this.hours;
  }

  /** Apakah toko buka pada waktu tertentu berdasarkan jam operasional "HH:MM - HH:MM". */
  isOpenAt(date: Date = new Date()): boolean {
    const match = /(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/.exec(this.hours ?? '');
    if (!match) return this.openNow;
    const minutes = date.getHours() * 60 + date.getMinutes();
    const start = Number(match[1]) * 60 + Number(match[2]);
    const end = Number(match[3]) * 60 + Number(match[4]);
    if (end >= start) return minutes >= start && minutes <= end;
    return minutes >= start || minutes <= end;
  }

  ubahProfil(data: Partial<Pick<Toko, 'name' | 'category' | 'address' | 'area' | 'hours' | 'phone' | 'description' | 'openNow'>>): void {
    if (data.name !== undefined) this.name = data.name;
    if (data.category !== undefined) this.category = data.category;
    if (data.address !== undefined) this.address = data.address;
    if (data.area !== undefined) this.area = data.area;
    if (data.hours !== undefined) this.hours = data.hours;
    if (data.phone !== undefined) this.phone = data.phone;
    if (data.description !== undefined) this.description = data.description;
    if (data.openNow !== undefined) this.openNow = data.openNow;
  }

  aturWhatsApp(phone: string): void {
    this.phone = phone;
  }
}
