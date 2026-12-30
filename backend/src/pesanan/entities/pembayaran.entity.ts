import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { PaymentMethodId, PaymentStatus } from '../../common/types.js';

/** Entity `Pembayaran` (SRS Modul 4 — metode, status, jumlah, periksa). */
@Entity('pembayaran')
export class Pembayaran {
  @PrimaryColumn('text')
  id: string;

  @Column('text', { nullable: true })
  pesananId: string | null;

  @Column('text')
  metode: PaymentMethodId;

  @Column('text')
  status: PaymentStatus;

  @Column('integer')
  jumlah: number;

  @Column('timestamptz')
  createdAt: Date;

  @Column('timestamptz', { nullable: true })
  paidAt: Date | null;

  /** Proses pembayaran; mengembalikan `true` bila berhasil. */
  prosesPembayaran(jumlah: number): boolean {
    this.jumlah = jumlah;
    if (!Number.isFinite(jumlah) || jumlah <= 0) {
      this.status = 'gagal';
      return false;
    }
    this.status = 'berhasil';
    this.paidAt = new Date();
    return true;
  }

  periksa(): boolean {
    return this.status === 'berhasil';
  }
}
