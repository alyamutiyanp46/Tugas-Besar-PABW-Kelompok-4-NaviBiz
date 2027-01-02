import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { SelectedOption } from '../../common/types.js';

/** Entity `ItemKeranjang` (SRS Modul 4 — jumlah, varian, catatan). */
@Entity('item_keranjang')
export class ItemKeranjang {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  keranjangId: string;

  @Column('text')
  productId: string;

  @Column('text')
  umkmId: string;

  @Column('text')
  umkmName: string;

  @Column('text')
  name: string;

  @Column('integer')
  basePrice: number;

  @Column('integer')
  quantity: number;

  @Column({ type: 'simple-json' })
  selectedOptions: SelectedOption[];

  @Column('text', { nullable: true })
  notes: string | null;

  @Column('text')
  imageIcon: string;

  @Column('text')
  accent: string;

  @Column('timestamptz')
  createdAt: Date;

  /** Subtotal item = (harga dasar + harga varian) x jumlah. */
  hitungSubtotal(): number {
    const priceDelta = this.selectedOptions.reduce((sum, option) => sum + option.priceDelta, 0);
    return (this.basePrice + priceDelta) * this.quantity;
  }
}
