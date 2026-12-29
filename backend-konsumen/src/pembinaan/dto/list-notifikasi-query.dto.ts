import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export type NotifikasiFilter =
  | 'all'
  | 'semua'
  | 'order'
  | 'pesanan'
  | 'promo'
  | 'product'
  | 'produk'
  | 'forum'
  | 'pelatihan';

export class ListNotifikasiQueryDto {
  /** Filter yang dipakai frontend: all | order | promo | product (ditambah forum). */
  @IsOptional()
  @IsIn(
    ['all', 'semua', 'order', 'pesanan', 'promo', 'product', 'produk', 'forum', 'pelatihan'],
    { message: 'type tidak valid.' },
  )
  type?: NotifikasiFilter;

  /** Alias `type` sesuai class diagram (`Notifikasi.kategori`). */
  @IsOptional()
  @IsIn(
    ['all', 'semua', 'order', 'pesanan', 'promo', 'product', 'produk', 'forum', 'pelatihan'],
    { message: 'kategori tidak valid.' },
  )
  kategori?: NotifikasiFilter;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20;
}
