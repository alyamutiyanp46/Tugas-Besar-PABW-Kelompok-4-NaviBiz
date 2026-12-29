import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { ItemKeranjang } from './item-keranjang.entity.js';

/** Entity `Keranjang` (SRS Modul 4 — KN-05). */
@Entity('keranjang')
export class Keranjang {
  @PrimaryColumn('text')
  id: string;

  @Column('text', { unique: true })
  userId: string;

  @Column('timestamptz')
  createdAt: Date;

  @Column('timestamptz')
  updatedAt: Date;

  /** Menandai keranjang berubah setelah produk ditambahkan. */
  tambahProduk(): void {
    this.updatedAt = new Date();
  }

  /** Total belanja seluruh item keranjang. */
  hitungTotal(items: ItemKeranjang[]): number {
    return items.reduce((total, item) => total + item.hitungSubtotal(), 0);
  }
}
