import { Type } from 'class-transformer';
import { IsEmail, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export const REPORT_ROLES = ['pemilik_umkm', 'calon_pemilik_umkm', 'konsumen'] as const;
export const REPORT_CATEGORIES = ['bug', 'complaint', 'suggestion', 'other'] as const;
export const REPORT_STATUSES = ['new', 'in_review', 'resolved', 'rejected'] as const;

export type ReportRoleValue = (typeof REPORT_ROLES)[number];
export type ReportCategoryValue = (typeof REPORT_CATEGORIES)[number];
export type ReportStatusValue = (typeof REPORT_STATUSES)[number];

export class CreateReportDto {
  @IsIn(REPORT_ROLES, { message: 'Peran pelapor tidak valid.' })
  reporterRole: ReportRoleValue;

  @IsString() @IsNotEmpty({ message: 'Nama wajib diisi.' }) @MaxLength(100)
  reporterName: string;

  @IsEmail({}, { message: 'Email tidak valid.' }) @MaxLength(200)
  reporterEmail: string;

  @IsOptional() @IsString() @MaxLength(30)
  reporterPhone?: string;

  @IsOptional() @IsIn(REPORT_CATEGORIES, { message: 'Kategori tidak valid.' })
  category?: ReportCategoryValue;

  @IsString() @IsNotEmpty({ message: 'Judul wajib diisi.' }) @MaxLength(150)
  subject: string;

  @IsString() @MinLength(10, { message: 'Pesan minimal 10 karakter.' }) @MaxLength(3000)
  message: string;

  @IsOptional() @IsString() @MaxLength(500)
  pageUrl?: string;

  // Honeypot: diisi bot -> diabaikan tanpa error.
  @IsOptional() @IsString() @MaxLength(200)
  website?: string;
}

export class ListReportsQueryDto {
  @IsOptional() @IsIn(['all', ...REPORT_STATUSES]) status: string = 'all';
  @IsOptional() @IsIn(['all', ...REPORT_CATEGORIES]) category: string = 'all';
  @IsOptional() @IsIn(['all', ...REPORT_ROLES]) role: string = 'all';
  @IsOptional() @IsString() search: string = '';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize: number = 10;
}

export class UpdateReportDto {
  @IsOptional() @IsIn(REPORT_STATUSES, { message: 'Status laporan tidak valid.' })
  status?: ReportStatusValue;

  @IsOptional() @IsString() @MaxLength(1000, { message: 'Catatan maksimal 1000 karakter.' })
  adminNote?: string;
}
