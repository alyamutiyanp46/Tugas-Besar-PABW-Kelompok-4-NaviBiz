import { IsOptional, IsString, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString({ message: 'Password saat ini wajib diisi.' })
  @MinLength(1, { message: 'Password saat ini wajib diisi.' })
  currentPassword: string;

  @IsString({ message: 'Password baru wajib diisi.' })
  @MinLength(8, { message: 'Password baru minimal 8 karakter.' })
  newPassword: string;

  @IsOptional()
  @IsString({ message: 'Konfirmasi password tidak valid.' })
  newPassword_confirmation?: string;
}
