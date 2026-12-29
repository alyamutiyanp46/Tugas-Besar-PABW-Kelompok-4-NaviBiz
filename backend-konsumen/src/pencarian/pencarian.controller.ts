import { Controller, Get, Param, Query, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { OptionalAuthGuard } from '../common/guards/auth.guard.js';
import { BerandaQueryDto } from './dto/beranda-query.dto.js';
import { ListProdukQueryDto } from './dto/list-produk-query.dto.js';
import { ListTokoQueryDto } from './dto/list-toko-query.dto.js';
import { PencarianService } from './pencarian.service.js';

/**
 * Boundary/control untuk use case KN-02 (Beranda), KN-03 (Cari & Filter UMKM),
 * dan KN-04 (Detail UMKM) — sesuai sequence diagram Gambar 70.
 */
@Controller()
export class PencarianController {
  constructor(private readonly pencarianService: PencarianService) {}

  /** KN-02 — ambilBeranda(lokasi). */
  @Get('beranda')
  @UseGuards(OptionalAuthGuard)
  ambilBeranda(@Query() query: BerandaQueryDto, @CurrentUserId() userId: string) {
    return this.pencarianService.ambilBeranda(userId || undefined, query);
  }

  @Get('categories')
  listKategori() {
    return this.pencarianService.listKategori();
  }

  /** Ditulis manual agar promo kosong tetap terkirim sebagai JSON `null`. */
  @Get('promos/active')
  async promoAktif(@Res() res: Response): Promise<void> {
    const promo = await this.pencarianService.promoAktif();
    res.json(promo);
  }

  /** KN-03 — cariUMKM(kataKunci, filter). */
  @Get('umkm')
  @UseGuards(OptionalAuthGuard)
  cariUMKM(@Query() query: ListTokoQueryDto, @CurrentUserId() userId: string) {
    return this.pencarianService.cariUMKM(query, userId || undefined);
  }

  /** KN-04 — detailUMKM(id). */
  @Get('umkm/:id')
  @UseGuards(OptionalAuthGuard)
  detailUMKM(@Param('id') id: string, @CurrentUserId() userId: string) {
    return this.pencarianService.detailUMKM(id, userId || undefined);
  }

  @Get('umkm/:umkmId/products')
  listProduk(@Param('umkmId') umkmId: string, @Query() query: ListProdukQueryDto) {
    return this.pencarianService.listProduk(umkmId, query);
  }

  @Get('umkm/:umkmId/products/:productId')
  detailProduk(
    @Param('umkmId') umkmId: string,
    @Param('productId') productId: string,
  ) {
    return this.pencarianService.detailProduk(umkmId, productId);
  }

  @Get('umkm/:umkmId/reviews')
  daftarUlasan(@Param('umkmId') umkmId: string) {
    return this.pencarianService.daftarUlasan(umkmId);
  }
}
