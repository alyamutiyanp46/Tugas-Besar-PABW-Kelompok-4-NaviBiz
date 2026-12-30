import { Controller, Get, HttpCode, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { FavoritesService, type ToggleFavoriteResponse } from './favorites.service.js';

@Controller('favorites')
@UseGuards(AuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  listFavorites(@CurrentUserId() userId: string) {
    return this.favoritesService.listFavorites(userId);
  }

  @Post(':umkmId')
  @HttpCode(200)
  toggleFavorite(
    @CurrentUserId() userId: string,
    @Param('umkmId') umkmId: string,
  ): Promise<ToggleFavoriteResponse> {
    return this.favoritesService.toggleFavorite(userId, umkmId);
  }
}
