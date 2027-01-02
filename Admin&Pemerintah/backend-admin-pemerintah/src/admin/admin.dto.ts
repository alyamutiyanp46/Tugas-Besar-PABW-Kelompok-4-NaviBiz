import { Type } from 'class-transformer';
import { IsBoolean, IsEmail, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { CATEGORIES, CITIES } from '../common/helpers.js';

export const USER_ROLES_QUERY = ['pemasok', 'investor', 'konsumen', 'pemilik_umkm', 'calon_pemilik_umkm'];
export const USER_STATUSES = ['pending', 'verified', 'suspended'];

export class ListUsersQueryDto {
  @IsOptional() @IsIn(['all', ...USER_ROLES_QUERY]) role: string = 'all';
  @IsOptional() @IsIn(['all', ...USER_STATUSES]) status: string = 'all';
  @IsOptional() @IsString() search: string = '';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize: number = 6;
}

export class UpdateUserDto {
  @IsOptional() @IsString() @IsNotEmpty({ message: 'Nama wajib diisi.' }) name?: string;
  @IsOptional() @IsEmail({}, { message: 'Email tidak valid.' }) email?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() businessName?: string;
}

export class UpdateUserStatusDto {
  @IsIn(USER_STATUSES, { message: 'Status tidak valid.' }) status: string;
  @IsOptional() @IsString() @MaxLength(500) reason?: string;
}

export class ReportQueryDto {
  @IsOptional() @IsIn(['daily', 'weekly', 'monthly']) period: 'daily' | 'weekly' | 'monthly' = 'weekly';
}

export class ListBusinessesQueryDto {
  @IsOptional() @IsString() search: string = '';
  @IsOptional() @IsIn(['all', ...CATEGORIES]) category: string = 'all';
  @IsOptional() @IsIn(['all', ...CITIES]) city: string = 'all';
}

export class UpdateBusinessDto {
  @IsOptional() @IsString() @IsNotEmpty({ message: 'Nama usaha wajib diisi.' }) businessName?: string;
  @IsOptional() @IsIn(CATEGORIES, { message: 'Kategori tidak valid.' }) category?: string;
  @IsOptional() @IsIn(CITIES, { message: 'Kota tidak valid.' }) city?: string;
}

export class UpdateServiceInfoDto {
  @IsOptional() @IsString() @IsNotEmpty({ message: 'Judul wajib diisi.' }) title?: string;
  @IsOptional() @IsString() @IsNotEmpty({ message: 'Deskripsi wajib diisi.' }) description?: string;
}

export class SaveSettingsDto {
  @IsOptional() @IsBoolean({ message: 'Nilai harus true atau false.' }) notifyVerification?: boolean;
  @IsOptional() @IsBoolean({ message: 'Nilai harus true atau false.' }) notifyReports?: boolean;
  @IsOptional() @IsBoolean({ message: 'Nilai harus true atau false.' }) notifyEmail?: boolean;
  @IsOptional() @IsBoolean({ message: 'Nilai harus true atau false.' }) twoFactor?: boolean;
}

export class CreateAnnouncementDto {
  @IsString() @IsNotEmpty({ message: 'Judul wajib diisi.' }) title: string;
  @IsString() @IsNotEmpty({ message: 'Isi pengumuman wajib diisi.' }) body: string;
}
