import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export type PesananStatusFilter = 'aktif' | 'selesai' | 'dibatalkan';

export class ListPesananQueryDto {
  @IsOptional()
  @IsIn(['aktif', 'selesai', 'dibatalkan'], { message: 'status tidak valid.' })
  status?: PesananStatusFilter;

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
  pageSize: number = 10;
}

export type PesananMasukFilter =
  | 'masuk'
  | 'semua'
  | 'diproses'
  | 'dikirim'
  | 'selesai'
  | 'dibatalkan';

export class ListPesananMasukQueryDto {
  @IsOptional()
  @IsIn(['masuk', 'semua', 'diproses', 'dikirim', 'selesai', 'dibatalkan'], {
    message: 'status tidak valid.',
  })
  status?: PesananMasukFilter;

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
