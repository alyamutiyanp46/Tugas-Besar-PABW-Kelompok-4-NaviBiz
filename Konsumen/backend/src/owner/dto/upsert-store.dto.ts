import { Allow, IsOptional, IsString } from 'class-validator';

export class UpsertStoreDto {
  @IsOptional()
  @IsString()
  store_name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  whatsapp_number?: string;

  @Allow()
  business_category_id?: string | number;

  @IsOptional()
  @IsString()
  business_category_other?: string;

  @Allow()
  setup_step?: string | number;

  @IsOptional()
  @IsString()
  setup_status?: string;
}
