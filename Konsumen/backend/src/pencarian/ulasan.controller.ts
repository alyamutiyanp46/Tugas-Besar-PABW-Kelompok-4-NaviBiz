import {
  Body,
  Controller,
  Delete,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { UlasanBodyDto } from './dto/ulasan.dto.js';
import { PencarianService } from './pencarian.service.js';

/** CRUD ulasan langsung dari halaman detail UMKM (di luar alur pesanan). */
@Controller()
@UseGuards(AuthGuard)
export class UlasanController {
  constructor(private readonly pencarianService: PencarianService) {}

  @Post('umkm/:umkmId/ulasan')
  buat(
    @CurrentUserId() userId: string,
    @Param('umkmId') umkmId: string,
    @Body() dto: UlasanBodyDto,
  ) {
    return this.pencarianService.buatUlasan(userId, umkmId, dto);
  }

  @Patch('ulasan/:id')
  ubah(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: UlasanBodyDto,
  ) {
    return this.pencarianService.ubahUlasan(userId, id, dto);
  }

  @Delete('ulasan/:id')
  hapus(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.pencarianService.hapusUlasan(userId, id);
  }
}
