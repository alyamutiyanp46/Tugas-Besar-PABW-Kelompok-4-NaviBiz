import { Type } from 'class-transformer';
import { Allow, IsInt, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class ProductDto {
  @IsOptional() @IsString() @MinLength(1) product_name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() icon?: string;
  @IsOptional() @IsString() category_name?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) price?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) cost?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) stock?: number;
  @IsOptional() @IsString() sku?: string;
  @IsOptional() @IsString() image_path?: string;
  // Multer owns the uploaded file; keep its multipart field whitelisted so
  // the global forbidNonWhitelisted pipe does not reject valid image uploads.
  @IsOptional() @Allow() image?: unknown;
}
