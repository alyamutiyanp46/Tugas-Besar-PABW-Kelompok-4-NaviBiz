import { IsEmail, IsIn, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsOptional() @IsString() @MinLength(3) name?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() @MinLength(9) phone?: string;
  @IsString() @MinLength(8) password!: string;
  @IsOptional() @IsIn(['pemilik_umkm', 'calon_pemilik', 'konsumen']) role?: string;
  // Alya's older API contract uses these names.
  @IsOptional() @IsString() full_name?: string;
  @IsOptional() @IsString() whatsapp_number?: string;
  @IsOptional() @IsString() password_confirmation?: string;
  @IsOptional() @IsString() kabupaten_kota?: string;
  @IsOptional() @IsString() kecamatan?: string;
}

export class LoginDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(8) password!: string;
}

export class VerifyOtpDto {
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() @Matches(/^\d{6}$/) code?: string;
  @IsOptional() @IsString() @Matches(/^\d{6}$/) otp?: string;
}
