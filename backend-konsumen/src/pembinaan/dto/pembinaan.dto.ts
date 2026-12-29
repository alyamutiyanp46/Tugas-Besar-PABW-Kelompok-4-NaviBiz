import { IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class SimpanInformasiDto {
  @IsString({ message: 'Judul wajib diisi.' })
  @MinLength(3, { message: 'Judul minimal 3 karakter.' })
  judul: string;

  @IsIn(['pelatihan', 'program', 'pengumuman'], { message: 'Jenis informasi tidak valid.' })
  jenis: 'pelatihan' | 'program' | 'pengumuman';

  @IsString({ message: 'Isi wajib diisi.' })
  @MinLength(5, { message: 'Isi minimal 5 karakter.' })
  isi: string;

  @IsOptional()
  @IsString()
  tanggal?: string;
}
