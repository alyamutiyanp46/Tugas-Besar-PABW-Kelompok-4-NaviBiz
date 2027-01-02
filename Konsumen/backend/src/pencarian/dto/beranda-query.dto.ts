import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';

export class BerandaQueryDto {
  @IsOptional()
  @IsString()
  lokasi?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'radiusKm harus berupa angka.' })
  @Min(0, { message: 'radiusKm tidak boleh negatif.' })
  radiusKm?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}
