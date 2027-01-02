import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Favorite } from '../favorites/entities/favorite.entity.js';
import { UsersModule } from '../users/users.module.js';
import { Kategori } from './entities/kategori.entity.js';
import { Produk } from './entities/produk.entity.js';
import { Toko } from './entities/toko.entity.js';
import { Ulasan } from './entities/ulasan.entity.js';
import { PencarianController } from './pencarian.controller.js';
import { PencarianService } from './pencarian.service.js';
import { UlasanController } from './ulasan.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Toko, Produk, Kategori, Ulasan, Favorite]),
    UsersModule,
  ],
  controllers: [PencarianController, UlasanController],
  providers: [PencarianService],
  exports: [PencarianService],
})
export class PencarianModule {}
