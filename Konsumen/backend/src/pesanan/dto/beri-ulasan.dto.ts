import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class BeriUlasanDto {
  @IsInt({ message: 'Rating harus berupa angka bulat 1-5.' })
  @Min(1, { message: 'Rating minimal 1 bintang.' })
  @Max(5, { message: 'Rating maksimal 5 bintang.' })
  rating: number;

  /** Alias `isi` sesuai class diagram Ulasan. */
  @IsOptional()
  @IsString({ message: 'Ulasan wajib diisi.' })
  body?: string;

  @IsOptional()
  @IsString({ message: 'Ulasan wajib diisi.' })
  isi?: string;

  @IsOptional()
  @IsString()
  umkmId?: string;
}
