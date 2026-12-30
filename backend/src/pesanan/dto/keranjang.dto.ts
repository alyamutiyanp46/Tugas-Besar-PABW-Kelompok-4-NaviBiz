import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import type { DeliveryMethodId, PaymentMethodId } from '../../common/types.js';

export class SelectedOptionDto {
  @IsString()
  @IsNotEmpty()
  groupId: string;

  @IsString()
  @IsNotEmpty()
  valueId: string;
}

export class TambahKeranjangDto {
  @IsString({ message: 'Produk tidak valid.' })
  @IsNotEmpty({ message: 'Produk tidak valid.' })
  productId: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Jumlah produk harus berupa angka bulat.' })
  @Min(1, { message: 'Jumlah produk minimal 1.' })
  @Max(99, { message: 'Jumlah produk maksimal 99.' })
  quantity: number = 1;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedOptionDto)
  selectedOptions?: SelectedOptionDto[];

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'Catatan maksimal 200 karakter.' })
  notes?: string;
}

export class UbahItemKeranjangDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Jumlah produk harus berupa angka bulat.' })
  @Min(0, { message: 'Jumlah produk tidak boleh negatif.' })
  @Max(99, { message: 'Jumlah produk maksimal 99.' })
  quantity?: number;

  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'Catatan maksimal 200 karakter.' })
  notes?: string;
}

export class CheckoutQueryDto {
  @IsOptional()
  @IsString()
  addressId?: string;

  @IsOptional()
  @IsIn(['pickup', 'delivery'], { message: 'Metode pengiriman tidak valid.' })
  deliveryMethod?: DeliveryMethodId;

  @IsOptional()
  @IsIn(['qris', 'transfer', 'cod'], { message: 'Metode pembayaran tidak valid.' })
  paymentMethod?: PaymentMethodId;
}
