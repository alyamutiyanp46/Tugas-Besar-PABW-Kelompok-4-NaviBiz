import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';
import { LEGAL_DOC_TYPES } from '../government/government.dto.js';

export class LegalDocInputDto {
  @IsString() @IsNotEmpty() key: string;
  @IsOptional() @IsString() @MaxLength(50) number?: string;
  @IsOptional() @IsString() @MaxLength(50) bankName?: string;
  @IsOptional() @IsString() @MaxLength(120) holderName?: string;
  @IsOptional() @IsString() @MaxLength(255) fileName?: string;
}

export class SaveStage4Dto {
  @IsArray() @ValidateNested({ each: true }) @Type(() => LegalDocInputDto)
  documents: LegalDocInputDto[];

  @IsOptional() @IsBoolean() advance?: boolean;
}

export class UploadLegalProofDto {
  @IsIn(LEGAL_DOC_TYPES, { message: 'Jenis dokumen tidak valid.' })
  docKey: 'nib' | 'npwp' | 'rekening';
}
