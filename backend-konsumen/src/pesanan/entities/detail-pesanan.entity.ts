import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { SelectedOption } from '../../common/types.js';

/** Entity `DetailPesanan` (SRS Modul 4 — jumlah, hargaSatuan, varian). */
@Entity('detail_pesanan')
export class DetailPesanan {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  pesananId: string;

  @Column('text')
  productId: string;

  @Column('text')
  umkmId: string;

  @Column('text')
  name: string;

  @Column('text')
  umkmName: string;

  @Column('text', { nullable: true })
  umkmPhone: string | null;

  @Column('integer')
  quantity: number;

  @Column('integer')
  unitPrice: number;

  @Column({ type: 'simple-json' })
  selectedOptions: SelectedOption[];

  @Column('text', { nullable: true })
  notes: string | null;

  @Column('text')
  imageIcon: string;

  hitungSubtotal(): number {
    return this.unitPrice * this.quantity;
  }
}
