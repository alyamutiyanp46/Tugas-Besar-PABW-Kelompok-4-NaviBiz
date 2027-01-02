import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export const LEGAL_DOC_TYPES = ['nib', 'npwp', 'rekening'] as const;
export type LegalDocTypeValue = (typeof LEGAL_DOC_TYPES)[number];

export class VerifyLegalDocDto {
  @IsIn(['verified', 'rejected'], { message: 'Keputusan harus verified atau rejected.' })
  decision: 'verified' | 'rejected';

  @IsOptional() @IsString() @MaxLength(500, { message: 'Catatan maksimal 500 karakter.' })
  note?: string;
}

export class CreateTrainingDto {
  @IsString() @IsNotEmpty({ message: 'Judul pelatihan wajib diisi.' }) @MaxLength(200) title: string;
  @IsString() @IsNotEmpty({ message: 'Deskripsi wajib diisi.' }) description: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Tanggal harus format YYYY-MM-DD.' }) date: string;
}
export class UpdateTrainingDto extends PartialType(CreateTrainingDto) {}

export class ProgramDto {
  @IsString() @IsNotEmpty({ message: 'Nama program wajib diisi.' }) title: string;
  @IsString() @IsNotEmpty({ message: 'Deskripsi program wajib diisi.' }) description: string;
}
export class UpdateProgramDto extends PartialType(ProgramDto) {}

export class AnnouncementDto {
  @IsString() @IsNotEmpty({ message: 'Judul pengumuman wajib diisi.' }) @MaxLength(200) title: string;
  @IsString() @IsNotEmpty({ message: 'Isi pengumuman wajib diisi.' }) description: string;
}
export class UpdateAnnouncementDto extends PartialType(AnnouncementDto) {}
