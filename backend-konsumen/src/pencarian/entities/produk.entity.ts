import { Column, Entity, PrimaryColumn } from 'typeorm';
import type { ProductOptionGroup } from '../../common/types.js';

/** Entity `Produk` (SRS Modul 4). */
@Entity('produk')
export class Produk {
  @PrimaryColumn('text')
  id: string;

  @Column('text')
  umkmId: string;

  @Column('text')
  name: string;

  @Column('text')
  description: string;

  @Column('integer')
  price: number;

  @Column('float')
  rating: number;

  @Column('integer')
  reviewCount: number;

  @Column('text')
  imageIcon: string;

  @Column('text')
  accent: string;

  @Column('boolean', { default: true })
  featured: boolean;

  @Column({ type: 'simple-json' })
  optionGroups: ProductOptionGroup[];

  // Kolom tambahan untuk produk yang dikelola Pemilik UMKM (role umkm).
  @Column('text', { nullable: true })
  storeId: string | null;

  @Column('integer', { default: 50 })
  stock: number;

  @Column('float', { nullable: true })
  cost: number | null;

  @Column('text', { nullable: true })
  sku: string | null;

  @Column('text', { nullable: true })
  categoryName: string | null;

  @Column('text', { nullable: true })
  imagePath: string | null;

  @Column('boolean', { default: true })
  isActive: boolean;

  getNama(): string {
    return this.name;
  }

  getHarga(): number {
    return this.price;
  }

  /** Subtotal = (harga + tambahan varian) x jumlah. */
  hitungSubtotal(jumlah: number, tambahanHarga = 0): number {
    return (this.price + tambahanHarga) * jumlah;
  }

  kurangiStok(jumlah: number): void {
    this.stock = Math.max(0, this.stock - jumlah);
  }

  tambahStok(jumlah: number): void {
    this.stock = Math.max(0, this.stock + jumlah);
  }

  ubahData(data: Partial<Pick<Produk, 'name' | 'description' | 'price' | 'imageIcon' | 'isActive' | 'categoryName'>>): void {
    if (data.name !== undefined) this.name = data.name;
    if (data.description !== undefined) this.description = data.description;
    if (data.price !== undefined) this.price = data.price;
    if (data.imageIcon !== undefined) this.imageIcon = data.imageIcon;
    if (data.isActive !== undefined) this.isActive = data.isActive;
    if (data.categoryName !== undefined) this.categoryName = data.categoryName;
  }
}
