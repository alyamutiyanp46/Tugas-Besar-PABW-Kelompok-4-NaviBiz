import { Allow, IsOptional, IsString } from 'class-validator';

export class ProductBodyDto {
  @IsOptional()
  @IsString()
  product_name?: string;

  @Allow()
  price?: string | number;

  @Allow()
  stock?: string | number;

  @Allow()
  cost?: string | number;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsString()
  category_name?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  image_path?: string;

  @Allow()
  is_active?: string | number | boolean;
}
