import { Type } from 'class-transformer';
import {
  Allow,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import type { DeliveryMethodId, DeliveryStatus, OrderStatus } from '../../common/types.js';

export class AturPengirimanDto {
  @IsOptional()
  @IsString()
  alamatTujuan?: string;

  /** ISO date string atau jumlah menit dari sekarang. */
  @IsOptional()
  @Allow()
  estimasiTiba?: string | number;

  /** Objek kurir { name, vehicle?, plate?, phone? } atau nama kurir (string). */
  @IsOptional()
  @Allow()
  kurir?: unknown;

  @IsOptional()
  @IsString()
  catatan?: string;
}

export class UbahStatusPesananDto {
  @IsIn(['diproses', 'dikirim', 'selesai', 'dibatalkan'], { message: 'Status pesanan tidak valid.' })
  status: OrderStatus;

  @IsOptional()
  @IsString()
  statusLabel?: string;

  /** Alasan penolakan/pembatalan oleh Pemilik UMKM. */
  @IsOptional()
  @IsString()
  cancelReason?: string;
}

export class PerbaruiPengirimanDto {
  @IsIn(['disiapkan', 'dalam_pengiriman', 'terkirim'], { message: 'Status pengiriman tidak valid.' })
  status: DeliveryStatus;

  @IsOptional()
  @Allow()
  estimasiTiba?: string | number;

  @IsOptional()
  @IsString()
  catatan?: string;
}

export class WhatsappItemDto {
  @IsString({ message: 'Produk tidak valid.' })
  @IsNotEmpty({ message: 'Produk tidak valid.' })
  productId: string;

  @IsInt({ message: 'Jumlah produk harus berupa angka bulat.' })
  @Min(1, { message: 'Jumlah produk minimal 1.' })
  @Max(99, { message: 'Jumlah produk maksimal 99.' })
  quantity: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class PesananWhatsappDto {
  @IsString({ message: 'Nama pelanggan wajib diisi.' })
  @IsNotEmpty({ message: 'Nama pelanggan wajib diisi.' })
  customerName: string;

  @IsString({ message: 'Nomor WhatsApp pelanggan wajib diisi.' })
  @IsNotEmpty({ message: 'Nomor WhatsApp pelanggan wajib diisi.' })
  customerPhone: string;

  @IsArray({ message: 'Item pesanan wajib diisi.' })
  @ArrayMinSize(1, { message: 'Item pesanan minimal 1.' })
  @ValidateNested({ each: true })
  @Type(() => WhatsappItemDto)
  items: WhatsappItemDto[];

  @IsOptional()
  @IsIn(['pickup', 'delivery'], { message: 'Metode pengiriman tidak valid.' })
  deliveryMethod?: DeliveryMethodId;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  catatan?: string;
}
