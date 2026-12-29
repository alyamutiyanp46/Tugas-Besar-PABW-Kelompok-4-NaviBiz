import { IsEmail, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @IsString({ message: 'Nama wajib diisi.' })
  @MinLength(3, { message: 'Nama minimal 3 karakter.' })
  name: string;

  @IsEmail({}, { message: 'Format email tidak valid.' })
  email: string;

  @IsString({ message: 'Nomor HP wajib diisi.' })
  @Matches(/^\d{9,14}$/, { message: 'Nomor HP harus 9-14 digit angka.' })
  phone: string;

  @IsString({ message: 'Lokasi wajib diisi.' })
  @MinLength(3, { message: 'Lokasi wajib diisi.' })
  location: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string | null;
}
