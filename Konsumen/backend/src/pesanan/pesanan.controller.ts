import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUserId } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { AuthGuard } from '../common/guards/auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ownerOk } from '../owner/owner-response.js';
import { BeriUlasanDto } from './dto/beri-ulasan.dto.js';
import { CreatePesananDto } from './dto/create-pesanan.dto.js';
import {
  CheckoutQueryDto,
  TambahKeranjangDto,
  UbahItemKeranjangDto,
} from './dto/keranjang.dto.js';
import { LaporkanMasalahDto, ProsesLaporanDto } from './dto/laporan.dto.js';
import {
  ListPesananMasukQueryDto,
  ListPesananQueryDto,
} from './dto/list-pesanan-query.dto.js';
import {
  AturPengirimanDto,
  PerbaruiPengirimanDto,
  PesananWhatsappDto,
  UbahStatusPesananDto,
} from './dto/owner-pesanan.dto.js';
import { PesananService } from './pesanan.service.js';

/**
 * Control `PesananController` pada sequence diagram Gambar 67:
 * KN-05..KN-10 (Konsumen) serta PU-06, PU-07, PU-08, PU-13 (Pemilik UMKM).
 */
@Controller()
@UseGuards(AuthGuard, RolesGuard)
export class PesananController {
  constructor(private readonly pesananService: PesananService) {}

  // ── KN-05: Memilih Produk dan Menambahkan ke Keranjang ────────────────────

  @Get('keranjang')
  tampilkanKeranjang(@CurrentUserId() userId: string) {
    return this.pesananService.tampilkanKeranjang(userId);
  }

  @Post('keranjang/items')
  tambahKeKeranjang(@CurrentUserId() userId: string, @Body() dto: TambahKeranjangDto) {
    return this.pesananService.tambahKeKeranjang(userId, dto);
  }

  @Patch('keranjang/items/:id')
  ubahItemKeranjang(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: UbahItemKeranjangDto,
  ) {
    return this.pesananService.ubahItemKeranjang(userId, id, dto);
  }

  @Delete('keranjang/items/:id')
  hapusItemKeranjang(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.pesananService.hapusItemKeranjang(userId, id);
  }

  @Delete('keranjang')
  kosongkanKeranjang(@CurrentUserId() userId: string) {
    return this.pesananService.kosongkanKeranjang(userId);
  }

  @Get('keranjang/checkout')
  tampilkanCheckout(
    @CurrentUserId() userId: string,
    @Query() query: CheckoutQueryDto,
  ) {
    return this.pesananService.tampilkanCheckout(userId, query);
  }

  // ── KN-06: Melakukan Checkout dan Pembayaran ──────────────────────────────

  @Post('orders')
  prosesPesanan(@CurrentUserId() userId: string, @Body() dto: CreatePesananDto) {
    return this.pesananService.prosesPesanan(userId, dto);
  }

  // ── KN-08: Melihat Riwayat Pesanan ────────────────────────────────────────

  @Get('orders')
  daftarPesanan(
    @CurrentUserId() userId: string,
    @Query() query: ListPesananQueryDto,
  ) {
    return this.pesananService.daftarPesanan(userId, query);
  }

  @Get('orders/:id')
  detailPesanan(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.pesananService.detailPesanan(userId, id);
  }

  @Post('orders/:id/cancel')
  @HttpCode(200)
  batalkanPesanan(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.pesananService.batalkanPesanan(userId, id);
  }

  // ── KN-07: Melacak Pesanan ────────────────────────────────────────────────

  @Get('orders/:id/lacak')
  lacakPesanan(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.pesananService.lacakPesanan(userId, id);
  }

  @Post('orders/:id/pesan-ulang')
  @HttpCode(200)
  pesanUlang(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.pesananService.pesanUlang(userId, id);
  }

  // ── KN-09: Memberikan Rating dan Ulasan ───────────────────────────────────

  @Post('orders/:id/ulasan')
  beriUlasan(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: BeriUlasanDto,
  ) {
    return this.pesananService.beriUlasan(userId, id, dto);
  }

  /** Route lama yang dipakai halaman Pesanan Saya (`POST /umkm/:umkmId/reviews`). */
  @Post('umkm/:umkmId/reviews')
  beriUlasanUmkm(
    @CurrentUserId() userId: string,
    @Param('umkmId') umkmId: string,
    @Body() dto: BeriUlasanDto,
  ) {
    return this.pesananService.beriUlasanUntukUmkm(userId, umkmId, dto);
  }

  // ── KN-10: Melaporkan Masalah Pesanan ─────────────────────────────────────

  @Post('orders/:id/laporan')
  laporkanMasalah(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: LaporkanMasalahDto,
  ) {
    return this.pesananService.laporkanMasalah(userId, id, dto);
  }

  @Get('orders/:id/laporan')
  daftarLaporanPesanan(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.pesananService.daftarLaporanPesanan(userId, id);
  }

  @Get('laporan/:id')
  detailLaporan(@CurrentUserId() userId: string, @Param('id') id: string) {
    return this.pesananService.detailLaporan(userId, id);
  }

  // ── PU-06: Konfirmasi Pesanan Masuk dan Mengatur Pengiriman ───────────────

  @Get('owner/pesanan')
  @Roles('umkm', 'admin')
  async listPesanan(
    @CurrentUserId() userId: string,
    @Query() query: ListPesananMasukQueryDto,
  ) {
    return ownerOk(await this.pesananService.listPesananMasuk(userId, query), 'Daftar pesanan.');
  }

  @Get('owner/pesanan/masuk')
  @Roles('umkm', 'admin')
  async listPesananMasuk(
    @CurrentUserId() userId: string,
    @Query() query: ListPesananMasukQueryDto,
  ) {
    const hasil = await this.pesananService.listPesananMasuk(userId, {
      status: 'masuk',
      page: query.page,
      pageSize: query.pageSize,
    });
    return ownerOk(hasil, 'Daftar pesanan masuk.');
  }

  @Get('owner/pesanan/:id')
  @Roles('umkm', 'admin')
  async detailPesananPemilik(@CurrentUserId() userId: string, @Param('id') id: string) {
    return ownerOk(
      await this.pesananService.detailPesananPemilik(userId, id),
      'Detail pesanan.',
    );
  }

  @Post('owner/pesanan/whatsapp')
  @Roles('umkm', 'admin')
  async pesananWhatsapp(
    @CurrentUserId() userId: string,
    @Body() dto: PesananWhatsappDto,
  ) {
    return ownerOk(
      await this.pesananService.buatPesananWhatsapp(userId, dto),
      'Pesanan WhatsApp berhasil dicatat.',
    );
  }

  @Post('owner/pesanan/:id/konfirmasi')
  @HttpCode(200)
  @Roles('umkm', 'admin')
  async konfirmasiPesanan(@CurrentUserId() userId: string, @Param('id') id: string) {
    return ownerOk(
      await this.pesananService.konfirmasiPesanan(userId, id),
      'Pesanan berhasil dikonfirmasi dan stok dikurangi.',
    );
  }

  @Put('owner/pesanan/:id/pengiriman')
  @Roles('umkm', 'admin')
  async aturPengiriman(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: AturPengirimanDto,
  ) {
    return ownerOk(
      await this.pesananService.aturPengiriman(userId, id, dto),
      'Pengiriman berhasil disimpan.',
    );
  }

  @Post('owner/pesanan/:id/pengiriman')
  @HttpCode(200)
  @Roles('umkm', 'admin')
  aturPengirimanViaPost(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: AturPengirimanDto,
  ) {
    return this.aturPengiriman(userId, id, dto);
  }

  // ── PU-07: Memperbarui Status Pesanan ─────────────────────────────────────

  @Patch('owner/pesanan/:id/status')
  @Roles('umkm', 'admin')
  async ubahStatus(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: UbahStatusPesananDto,
  ) {
    return ownerOk(
      await this.pesananService.ubahStatus(userId, id, dto),
      'Status pesanan berhasil diperbarui.',
    );
  }

  // ── PU-08: Mengantarkan Pesanan kepada Konsumen ───────────────────────────

  @Patch('owner/pengiriman/:id/status')
  @Roles('umkm', 'admin')
  async perbaruiStatusPengiriman(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: PerbaruiPengirimanDto,
  ) {
    return ownerOk(
      await this.pesananService.perbaruiStatusPengiriman(userId, id, dto),
      'Status pengiriman berhasil diperbarui.',
    );
  }

  @Patch('owner/pesanan/:id/antar')
  @Roles('umkm', 'admin')
  async antarPesanan(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: PerbaruiPengirimanDto,
  ) {
    return ownerOk(
      await this.pesananService.antarPesanan(userId, id, dto),
      'Status pengiriman berhasil diperbarui.',
    );
  }

  // ── PU-13: Menerima Feedback dari Pelanggan ───────────────────────────────

  @Get('owner/feedback')
  @Roles('umkm', 'admin')
  async terimaFeedback(@CurrentUserId() userId: string) {
    return ownerOk(
      await this.pesananService.terimaFeedback(userId),
      'Feedback pelanggan.',
    );
  }

  @Get('owner/ulasan')
  @Roles('umkm', 'admin')
  async daftarUlasanPemilik(@CurrentUserId() userId: string) {
    const feedback = await this.pesananService.terimaFeedback(userId);
    return ownerOk(feedback.ulasan, 'Daftar ulasan pelanggan.');
  }

  @Get('owner/laporan')
  @Roles('umkm', 'admin')
  async daftarLaporanPemilik(@CurrentUserId() userId: string) {
    const feedback = await this.pesananService.terimaFeedback(userId);
    return ownerOk(feedback.laporan, 'Daftar laporan pelanggan.');
  }

  @Patch('owner/laporan/:id/proses')
  @Roles('umkm', 'admin')
  async prosesLaporan(
    @CurrentUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: ProsesLaporanDto,
  ) {
    return ownerOk(
      await this.pesananService.prosesLaporan(userId, id, dto.solusi),
      'Solusi laporan berhasil dikirim.',
    );
  }
}
