import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { Courier, DeliveryStatus } from '../../common/types.js';

/** Entity `Pengiriman` (SRS Modul 4 — alamatTujuan, status, estimasiTiba). */
@Entity('pengiriman')
export class Pengiriman {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  pesananId: string;

  @Column('text')
  alamatTujuan: string;

  @Column('text')
  status: DeliveryStatus;

  @Column('timestamptz', { nullable: true })
  estimasiTiba: Date | null;

  @Column({ type: 'simple-json', nullable: true })
  kurir: Courier | null;

  @Column('text', { nullable: true })
  catatan: string | null;

  @Column('timestamptz')
  createdAt: Date;

  @Column('timestamptz')
  updatedAt: Date;

  perbaruiStatus(status: DeliveryStatus): void {
    this.status = status;
    this.updatedAt = new Date();
  }

  ubahStatusPengiriman(status: DeliveryStatus): void {
    this.perbaruiStatus(status);
  }
}
