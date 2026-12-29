import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Address } from '../addresses/entities/address.entity.js';
import { DeliveryMethod } from '../checkout/entities/delivery-method.entity.js';
import { PaymentMethod } from '../checkout/entities/payment-method.entity.js';
import { Favorite } from '../favorites/entities/favorite.entity.js';
import { BusinessCategory } from '../owner/entities/business-category.entity.js';
import { ForumComment } from '../owner/entities/forum-comment.entity.js';
import { ForumPost } from '../owner/entities/forum-post.entity.js';
import { OwnerTransaction } from '../owner/entities/owner-transaction.entity.js';
import { Store } from '../owner/entities/store.entity.js';
import { Kategori } from '../pencarian/entities/kategori.entity.js';
import { Produk } from '../pencarian/entities/produk.entity.js';
import { Promo } from '../pencarian/entities/promo.entity.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { Ulasan } from '../pencarian/entities/ulasan.entity.js';
import { AksesPembinaan } from '../pembinaan/entities/akses-pembinaan.entity.js';
import { InformasiPembinaan } from '../pembinaan/entities/informasi-pembinaan.entity.js';
import { Notifikasi } from '../pembinaan/entities/notifikasi.entity.js';
import { DetailPesanan } from '../pesanan/entities/detail-pesanan.entity.js';
import { LaporanMasalah } from '../pesanan/entities/laporan-masalah.entity.js';
import { Pembayaran } from '../pesanan/entities/pembayaran.entity.js';
import { Pengiriman } from '../pesanan/entities/pengiriman.entity.js';
import { Pesanan } from '../pesanan/entities/pesanan.entity.js';
import { UserSettings } from '../users/entities/user-settings.entity.js';
import { User } from '../users/entities/user.entity.js';
import { SeedService } from './seed.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserSettings,
      Kategori,
      Promo,
      Toko,
      Produk,
      Ulasan,
      Favorite,
      Address,
      PaymentMethod,
      DeliveryMethod,
      Pesanan,
      DetailPesanan,
      Pembayaran,
      Pengiriman,
      LaporanMasalah,
      Notifikasi,
      InformasiPembinaan,
      AksesPembinaan,
      BusinessCategory,
      Store,
      OwnerTransaction,
      ForumPost,
      ForumComment,
    ]),
  ],
  providers: [SeedService],
})
export class DatabaseModule {}
