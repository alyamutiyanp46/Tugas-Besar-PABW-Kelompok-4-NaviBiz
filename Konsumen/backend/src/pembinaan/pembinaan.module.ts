import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AksesPembinaan } from './entities/akses-pembinaan.entity.js';
import { InformasiPembinaan } from './entities/informasi-pembinaan.entity.js';
import { Notifikasi } from './entities/notifikasi.entity.js';
import { NotifikasiService } from './notifikasi.service.js';
import { PembinaanController } from './pembinaan.controller.js';
import { PembinaanService } from './pembinaan.service.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Notifikasi,
      InformasiPembinaan,
      AksesPembinaan,
      User,
      Toko,
    ]),
    UsersModule,
  ],
  controllers: [PembinaanController],
  providers: [NotifikasiService, PembinaanService],
  exports: [NotifikasiService, PembinaanService],
})
export class PembinaanModule {}
