import { IsOptional, IsString, MinLength } from 'class-validator';

export class LaporkanMasalahDto {
  @IsString({ message: 'Uraian laporan wajib diisi.' })
  @MinLength(5, { message: 'Uraian laporan minimal 5 karakter.' })
  uraian: string;

  @IsOptional()
  @IsString()
  umkmId?: string;
}

export class ProsesLaporanDto {
  @IsString({ message: 'Solusi wajib diisi.' })
  @MinLength(3, { message: 'Solusi minimal 3 karakter.' })
  solusi: string;
}
