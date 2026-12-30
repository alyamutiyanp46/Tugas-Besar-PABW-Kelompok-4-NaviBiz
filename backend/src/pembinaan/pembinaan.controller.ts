import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard, OptionalAuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ListNotifikasiQueryDto } from './dto/list-notifikasi-query.dto.js';
import { SimpanInformasiDto } from './dto/pembinaan.dto.js';
import { NotifikasiService } from './notifikasi.service.js';
import { PembinaanService } from './pembinaan.service.js';

/**
 * Boundary/control untuk KN-11 (Melihat Notifikasi) dan alur Pembinaan
 * pada sequence diagram Gambar 75.
 */
@Controller()
export class PembinaanController {
  constructor(
    private readonly notifikasiService: NotifikasiService,
    private readonly pembinaanService: PembinaanService,
  ) {}

  /** KN-11 — ambilNotifikasi() + getKategori(). */
  @Get('notifications')
  @UseGuards(AuthGuard)
  ambilNotifikasi(
    @CurrentUserId() userId: string,
    @Query() query: ListNotifikasiQueryDto,
  ) {
    return this.notifikasiService.list(userId, query);
  }

  @Get('notifications/unread-count')
  @UseGuards(AuthGuard)
  jumlahBelumDibaca(@CurrentUserId() userId: string) {
    return this.notifikasiService.unreadCount(userId);
  }

  @Patch('notifications/read-all')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  tandaiSemuaDibaca(@CurrentUserId() userId: string): Promise<void> {
    return this.notifikasiService.markAllRead(userId);
  }

  @Patch('notifications/:id/read')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  tandaiDibaca(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
  ): Promise<void> {
    return this.notifikasiService.markRead(userId, id);
  }

  @Get('notifications/:id')
  @UseGuards(AuthGuard)
  detailNotifikasi(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.notifikasiService.detail(userId, id);
  }

  /** Gambar 75 — ambilInformasi(). */
  @Get('pembinaan')
  @UseGuards(OptionalAuthGuard)
  ambilInformasi() {
    return this.pembinaanService.ambilInformasi();
  }

  /** Gambar 75 — simpanInformasi(data) oleh Pemerintah (role admin). */
  @Post('pembinaan')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  simpanInformasi(@CurrentUserId() userId: string, @Body() dto: SimpanInformasiDto) {
    return this.pembinaanService.simpanInformasi(userId, dto);
  }

  /** Gambar 75 — detailPembinaan(id) + catatAkses(). */
  @Get('pembinaan/:id')
  @UseGuards(OptionalAuthGuard)
  detailPembinaan(@Param('id') id: string, @CurrentUserId() userId: string) {
    return this.pembinaanService.detailPembinaan(userId || undefined, id);
  }

  /** Gambar 75 — hitungAkses(id) untuk pemantauan Pemerintah. */
  @Get('pembinaan/:id/akses')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  hitungAkses(@Param('id') id: string) {
    return this.pembinaanService.hitungAkses(id);
  }

  @Get('pembinaan/:id/akses-detail')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  daftarAkses(@Param('id') id: string) {
    return this.pembinaanService.daftarAkses(id);
  }
}
