import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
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
import { SelectedOptionDto } from './keranjang.dto.js';

export class CreatePesananItemDto {
  @IsString({ message: 'Produk tidak valid.' })
  @IsNotEmpty({ message: 'Produk tidak valid.' })
  productId: string;

  @IsInt({ message: 'Jumlah produk harus berupa angka bulat.' })
  @Min(1, { message: 'Jumlah produk minimal 1.' })
  @Max(99, { message: 'Jumlah produk maksimal 99.' })
  quantity: number;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  notes?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SelectedOptionDto)
  selectedOptions?: SelectedOptionDto[];
}

export class CreatePesananDto {
  /** Bila kosong, item diambil dari Keranjang milik konsumen di server. */
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePesananItemDto)
  items?: CreatePesananItemDto[];

  @IsOptional()
  @IsString()
  addressId?: string;

  @IsIn(['pickup', 'delivery'], { message: 'Metode pengiriman tidak valid.' })
  deliveryMethod: DeliveryMethodId;

  @IsIn(['qris', 'transfer', 'cod'], { message: 'Metode pembayaran tidak valid.' })
  paymentMethod: PaymentMethodId;

  /** Simulasi alt [pembayaran gagal] pada sequence diagram Gambar 67. */
  @IsOptional()
  @IsBoolean()
  simulatePaymentFailure?: boolean;
}
