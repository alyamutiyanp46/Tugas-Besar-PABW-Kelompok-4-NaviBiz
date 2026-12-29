import {
  Body,
  Controller,
  Get,
  HttpCode,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UpsertStoreDto } from './dto/upsert-store.dto.js';
import { ownerOk } from './owner-response.js';
import { StoreService } from './store.service.js';

@Controller('store')
@UseGuards(AuthGuard, RolesGuard)
@Roles('umkm', 'admin')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get('categories')
  async categories() {
    return ownerOk(await this.storeService.listCategories(), 'Daftar kategori usaha.');
  }

  @Get()
  async get(@CurrentUserId() userId: string) {
    return ownerOk(await this.storeService.getStore(userId), 'Profil toko.');
  }

  @Post()
  @HttpCode(200)
  async save(@CurrentUserId() userId: string, @Body() dto: UpsertStoreDto) {
    return ownerOk(
      await this.storeService.upsertStore(userId, dto),
      'Profil toko berhasil disimpan.',
    );
  }

  @Put()
  @HttpCode(200)
  update(@CurrentUserId() userId: string, @Body() dto: UpsertStoreDto) {
    return this.save(userId, dto);
  }

  @Patch()
  @HttpCode(200)
  patch(@CurrentUserId() userId: string, @Body() dto: UpsertStoreDto) {
    return this.save(userId, dto);
  }
}
