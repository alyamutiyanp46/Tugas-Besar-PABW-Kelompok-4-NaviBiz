import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class StoreSaveDto {
  @IsString() @MinLength(1) store_name!: string;
  @IsString() @MinLength(1) address!: string;
  @IsString() @MinLength(8) whatsapp_number!: string;
  @Type(() => Number) @IsInt() @Min(1) business_category_id!: number;
  @IsOptional() @IsString() business_category_other?: string;
  @IsOptional() @Type(() => Number) @IsInt() setup_step?: number;
  @IsOptional() @IsIn(['draft', 'done']) setup_status?: string;
}
