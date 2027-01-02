import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export type TokoSort = 'terdekat' | 'rating' | 'populer';

export class ListTokoQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  /** Alias `search` sesuai nama parameter pada sequence diagram (`kataKunci`). */
  @IsOptional()
  @IsString()
  kataKunci?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'radiusKm harus berupa angka.' })
  @Min(0, { message: 'radiusKm tidak boleh negatif.' })
  radiusKm?: number;

  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  @IsBoolean()
  openNow?: boolean;

  @IsOptional()
  @IsIn(['terdekat', 'rating', 'populer'], { message: 'sort tidak valid.' })
  sort?: TokoSort;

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
