import { IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString({ message: 'Token reset wajib diisi.' })
  @IsNotEmpty({ message: 'Token reset wajib diisi.' })
  accessToken: string;

  @IsString({ message: 'Password baru wajib diisi.' })
  @MinLength(8, { message: 'Password baru minimal 8 karakter.' })
  newPassword: string;

  @IsOptional()
  @IsString({ message: 'Konfirmasi password tidak valid.' })
  newPassword_confirmation?: string;
}
