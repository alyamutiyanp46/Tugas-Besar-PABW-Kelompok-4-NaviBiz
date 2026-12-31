import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsNumber, IsOptional, IsString, IsUUID, Min, ValidateNested } from 'class-validator';

class SaleItemDto {
  @IsUUID() product_id!: string;
  @Type(() => Number) @IsInt() @Min(1) quantity!: number;
}

export class CreateSaleDto {
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => SaleItemDto) items!: SaleItemDto[];
  @IsOptional() @IsString() payment_method?: string;
  @IsOptional() @IsString() payment_method_code?: string;
  @IsOptional() @IsString() customer_name?: string;
  @IsOptional() @IsString() discount_type?: string;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) discount_value?: number;
  @IsOptional() @IsString() note?: string;
}
