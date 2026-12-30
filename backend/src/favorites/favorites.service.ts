import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { newId } from '../common/utils/id.js';
import type { TokoResponse } from '../common/types.js';
import { toTokoResponse } from '../pencarian/pencarian.mapper.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { Favorite } from './entities/favorite.entity.js';

export interface ToggleFavoriteResponse {
  isFavorite: boolean;
}

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite) private readonly favorites: Repository<Favorite>,
    @InjectRepository(Toko) private readonly tokos: Repository<Toko>,
  ) {}

  async listFavorites(userId: string): Promise<TokoResponse[]> {
    const rows = await this.favorites.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
    if (rows.length === 0) return [];

    const tokos = await this.tokos.find({ where: { id: In(rows.map((row) => row.umkmId)) } });
    const byId = new Map(tokos.map((toko) => [toko.id, toko]));

    const result: TokoResponse[] = [];
    for (const row of rows) {
      const toko = byId.get(row.umkmId);
      if (toko) result.push(toTokoResponse(toko, true));
    }
    return result;
  }

  async toggleFavorite(userId: string, umkmId: string): Promise<ToggleFavoriteResponse> {
    const toko = await this.tokos.findOne({ where: { id: umkmId } });
    if (!toko) throw new NotFoundException('UMKM tidak ditemukan.');

    const existing = await this.favorites.findOne({ where: { userId, umkmId } });
    if (existing) {
      await this.favorites.delete({ id: existing.id });
      return { isFavorite: false };
    }

    await this.favorites.save({
      id: newId('fav'),
      userId,
      umkmId,
      createdAt: new Date(),
    });
    return { isFavorite: true };
  }
}
