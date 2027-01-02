import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  /** Konsumen mengirim phone + email; Pemilik UMKM cukup email + password. */
  @IsOptional()
  @IsString({ message: 'Nomor WhatsApp tidak valid.' })
  phone?: string;

  @IsEmail({}, { message: 'Format email tidak valid.' })
  email: string;

  @IsString({ message: 'Password wajib diisi.' })
  @MinLength(8, { message: 'Password minimal 8 karakter.' })
  password: string;
}
