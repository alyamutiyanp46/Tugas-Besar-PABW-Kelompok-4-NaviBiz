import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { Favorite } from './entities/favorite.entity.js';
import { FavoritesController } from './favorites.controller.js';
import { FavoritesService } from './favorites.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Favorite, Toko])],
  controllers: [FavoritesController],
  providers: [FavoritesService],
})
export class FavoritesModule {}
