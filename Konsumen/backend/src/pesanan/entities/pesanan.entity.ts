import { Column, Entity, PrimaryColumn } from 'typeorm';
import type {
  AddressSnapshot,
  Courier,
  DeliveryMethodId,
  OrderSource,
  OrderStatus,
  OrderTimelineStep,
  PaymentMethodId,
  PaymentStatus,
} from '../../common/types.js';

/** Entity `Pesanan` (SRS Modul 4 — status, total, konfirmasi, ubahStatus). */
@Entity('pesanan')
export class Pesanan {
  @PrimaryColumn('text')
  id: string;

  @Column('text', { nullable: true })
  userId: string | null;

  @Column('text')
  code: string;

  @Column('text', { nullable: true })
  invoiceNo: string | null;

  @Column('text')
  status: OrderStatus;

  @Column('text')
  statusLabel: string;

  @Column('integer')
  subtotal: number;

  @Column('integer')
  shipping: number;

  @Column('integer')
  discount: number;

  @Column('integer')
  total: number;

  @Column('text')
  paymentMethod: PaymentMethodId;

  @Column('text')
  deliveryMethod: DeliveryMethodId;

  @Column({ type: 'simple-json', nullable: true })
  address: AddressSnapshot | null;

  @Column('timestamptz')
  createdAt: Date;

  @Column('text', { nullable: true })
  etaText: string | null;

  @Column({ type: 'simple-json' })
  timeline: OrderTimelineStep[];

  @Column({ type: 'simple-json', nullable: true })
  courier: Courier | null;

  /** Diisi saat Pemilik UMKM mengonfirmasi pesanan (PU-06). */
  @Column('timestamptz', { nullable: true })
  confirmedAt: Date | null;

  @Column('text', { default: 'aplikasi' })
  source: OrderSource;

  @Column('text', { default: 'berhasil' })
  paymentStatus: PaymentStatus;

  @Column('boolean', { default: false })
  reviewed: boolean;

  /** Data konsumen untuk pesanan yang masuk lewat WhatsApp. */
  @Column('text', { nullable: true })
  customerName: string | null;

  @Column('text', { nullable: true })
  customerPhone: string | null;

  @Column('text', { nullable: true })
  notes: string | null;

  /** Alasan penolakan/pembatalan oleh Pemilik UMKM. */
  @Column('text', { nullable: true })
  cancelReason: string | null;

  konfirmasi(): void {
    this.confirmedAt = new Date();
    this.status = 'diproses';
    this.statusLabel = 'DIKONFIRMASI';
  }

  ubahStatus(status: OrderStatus, statusLabel?: string): void {
    this.status = status;
    this.statusLabel = statusLabel ?? defaultStatusLabel(status);
  }

  getStatus(): { status: OrderStatus; statusLabel: string; estimasiTiba: string | null } {
    return {
      status: this.status,
      statusLabel: this.statusLabel,
      estimasiTiba: this.etaText,
    };
  }
}

function defaultStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'diproses':
      return 'DIPROSES';
    case 'dikirim':
      return 'DALAM PENGIRIMAN';
    case 'selesai':
      return 'SELESAI';
    case 'dibatalkan':
      return 'DIBATALKAN';
  }
}
