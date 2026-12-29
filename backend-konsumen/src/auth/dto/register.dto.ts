import { IsEmail, IsIn, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  /** Field standar Konsumen. */
  @IsOptional()
  @IsString({ message: 'Nama wajib diisi.' })
  @MinLength(3, { message: 'Nama minimal 3 karakter.' })
  name?: string;

  /** Alias dari frontend Pemilik UMKM. */
  @IsOptional()
  @IsString({ message: 'Nama wajib diisi.' })
  @MinLength(3, { message: 'Nama minimal 3 karakter.' })
  full_name?: string;

  @IsEmail({}, { message: 'Format email tidak valid.' })
  email: string;

  @IsOptional()
  @IsString({ message: 'Nomor WhatsApp wajib diisi.' })
  @Matches(/^\+?[0-9\s-]{9,18}$/, {
    message: 'Nomor WhatsApp harus 9-13 digit setelah +62.',
  })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'Nomor WhatsApp wajib diisi.' })
  @Matches(/^\+?[0-9\s-]{9,18}$/, {
    message: 'Nomor WhatsApp harus 9-13 digit setelah +62.',
  })
  whatsapp_number?: string;

  @IsString({ message: 'Password wajib diisi.' })
  @MinLength(8, { message: 'Password minimal 8 karakter.' })
  password: string;

  @IsOptional()
  @IsString({ message: 'Konfirmasi password tidak valid.' })
  password_confirmation?: string;

  /** 'konsumen' (default) atau 'umkm' untuk Pemilik UMKM. */
  @IsOptional()
  @IsIn(['konsumen', 'umkm'], { message: 'Role tidak valid.' })
  role?: 'konsumen' | 'umkm';
}
