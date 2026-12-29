import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Address } from '../addresses/entities/address.entity.js';
import { DeliveryMethod } from '../checkout/entities/delivery-method.entity.js';
import { PaymentMethod } from '../checkout/entities/payment-method.entity.js';
import { Store } from '../owner/entities/store.entity.js';
import { Produk } from '../pencarian/entities/produk.entity.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { Ulasan } from '../pencarian/entities/ulasan.entity.js';
import { PembinaanModule } from '../pembinaan/pembinaan.module.js';
import { UsersModule } from '../users/users.module.js';
import { DetailPesanan } from './entities/detail-pesanan.entity.js';
import { ItemKeranjang } from './entities/item-keranjang.entity.js';
import { Keranjang } from './entities/keranjang.entity.js';
import { LaporanMasalah } from './entities/laporan-masalah.entity.js';
import { Pembayaran } from './entities/pembayaran.entity.js';
import { Pengiriman } from './entities/pengiriman.entity.js';
import { Pesanan } from './entities/pesanan.entity.js';
import { PesananController } from './pesanan.controller.js';
import { PesananService } from './pesanan.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Pesanan,
      DetailPesanan,
      Pembayaran,
      Pengiriman,
      LaporanMasalah,
      Keranjang,
      ItemKeranjang,
      Produk,
      Toko,
      Ulasan,
      Address,
      PaymentMethod,
      DeliveryMethod,
      Store,
    ]),
    UsersModule,
    PembinaanModule,
  ],
  controllers: [PesananController],
  providers: [PesananService],
  exports: [PesananService],
})
export class PesananModule {}
