import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  AksesPembinaanResponse,
  HitungAksesResponse,
  InformasiPembinaanResponse,
} from '../common/types.js';
import { newId } from '../common/utils/id.js';
import { Toko } from '../pencarian/entities/toko.entity.js';
import { User } from '../users/entities/user.entity.js';
import type { SimpanInformasiDto } from './dto/pembinaan.dto.js';
import { AksesPembinaan } from './entities/akses-pembinaan.entity.js';
import { InformasiPembinaan } from './entities/informasi-pembinaan.entity.js';
import { NotifikasiService } from './notifikasi.service.js';

@Injectable()
export class PembinaanService {
  constructor(
    @InjectRepository(InformasiPembinaan)
    private readonly informasiRepo: Repository<InformasiPembinaan>,
    @InjectRepository(AksesPembinaan)
    private readonly aksesRepo: Repository<AksesPembinaan>,
    @InjectRepository(User) private readonly usersRepo: Repository<User>,
    @InjectRepository(Toko) private readonly tokoRepo: Repository<Toko>,
    private readonly notifikasiService: NotifikasiService,
  ) {}

  private async jumlahAkses(informasiId: string): Promise<number> {
    return this.aksesRepo.count({ where: { informasiId } });
  }

  private async toResponse(
    informasi: InformasiPembinaan,
  ): Promise<InformasiPembinaanResponse> {
    return {
      id: informasi.id,
      judul: informasi.getJudul(),
      jenis: informasi.jenis,
      isi: informasi.isi,
      tanggal: informasi.tanggal,
      status: informasi.status,
      jumlahAkses: await this.jumlahAkses(informasi.id),
      createdAt:
        informasi.createdAt instanceof Date
          ? informasi.createdAt.toISOString()
          : String(informasi.createdAt),
    };
  }

  /** `PembinaanController.ambilInformasi()` pada Gambar 75. */
  async ambilInformasi(): Promise<InformasiPembinaanResponse[]> {
    const rows = await this.informasiRepo.find({
      where: { status: 'terbit' },
      order: { createdAt: 'DESC' },
    });
    return Promise.all(rows.map((row) => this.toResponse(row)));
  }

  /**
   * `PembinaanController.simpanInformasi(data)` pada Gambar 75:
   * InformasiPembinaan <<create>> -> terbitkan() -> Notifikasi <<create>> untuk UMKM.
   */
  async simpanInformasi(
    userId: string,
    dto: SimpanInformasiDto,
  ): Promise<InformasiPembinaanResponse> {
    const informasi = this.informasiRepo.create({
      id: newId('pembinaan'),
      judul: dto.judul.trim(),
      jenis: dto.jenis,
      isi: dto.isi.trim(),
      tanggal: dto.tanggal?.trim() || new Date().toISOString().slice(0, 10),
      status: 'draft',
      dibuatOleh: userId,
      createdAt: new Date(),
    });
    informasi.terbitkan();
    await this.informasiRepo.save(informasi);

    const umkmUsers = await this.usersRepo.find({ where: { role: 'umkm' } });
    for (const user of umkmUsers) {
      await this.notifikasiService.kirim({
        userId: user.id,
        kategori: 'pelatihan',
        judul: `Informasi ${informasi.jenis === 'pelatihan' ? 'Pelatihan' : 'Pembinaan'} Baru`,
        isi: `${informasi.judul} — ${informasi.isi}`,
        aksiLabel: 'Lihat Detail',
        aksiHref: `/pembinaan/${informasi.id}`,
        ikon: informasi.jenis === 'pelatihan' ? 'school' : 'campaign',
      });
    }

    return this.toResponse(informasi);
  }

  /** `PembinaanController.detailPembinaan(id)` pada Gambar 75 (+ catatAkses). */
  async detailPembinaan(
    userId: string | undefined,
    id: string,
  ): Promise<InformasiPembinaanResponse & { diakses: boolean }> {
    const informasi = await this.informasiRepo.findOne({ where: { id } });
    if (!informasi) throw new NotFoundException('Informasi pembinaan tidak ditemukan.');

    let diakses = false;
    if (userId) {
      const user = await this.usersRepo.findOne({ where: { id: userId } });
      if (user?.role === 'umkm') {
        const toko = await this.tokoRepo.findOne({ where: { ownerUserId: userId } });
        const existing = await this.aksesRepo.findOne({
          where: { informasiId: id, userId },
        });
        if (!existing) {
          const akses = this.aksesRepo.create({
            id: newId('akses'),
            informasiId: id,
            userId,
            umkmId: toko?.id ?? null,
            waktuAkses: new Date(),
          });
          akses.catatAkses();
          await this.aksesRepo.save(akses);
        }
        diakses = true;
      }
    }

    return { ...(await this.toResponse(informasi)), diakses };
  }

  /** `PembinaanController.hitungAkses(id)` pada Gambar 75. */
  async hitungAkses(id: string): Promise<HitungAksesResponse> {
    const informasi = await this.informasiRepo.findOne({ where: { id } });
    if (!informasi) throw new NotFoundException('Informasi pembinaan tidak ditemukan.');

    const rows = await this.aksesRepo.find({ where: { informasiId: id } });
    const umkmIds = new Set(
      rows.map((row) => row.umkmId ?? row.userId).filter((value): value is string => Boolean(value)),
    );
    const terakhir = rows
      .map((row) => new Date(row.getWaktuAkses()).getTime())
      .filter((time) => Number.isFinite(time))
      .sort((a, b) => b - a)[0];
    const jumlahAkses = rows.reduce((total, row) => total + row.getJumlahAkses(), 0);

    return {
      informasiId: id,
      jumlahAkses,
      jumlahUmkm: umkmIds.size,
      waktuAksesTerakhir: terakhir ? new Date(terakhir).toISOString() : null,
    };
  }

  async daftarAkses(id: string): Promise<AksesPembinaanResponse[]> {
    const informasi = await this.informasiRepo.findOne({ where: { id } });
    if (!informasi) throw new NotFoundException('Informasi pembinaan tidak ditemukan.');

    const rows = await this.aksesRepo.find({
      where: { informasiId: id },
      order: { waktuAkses: 'DESC' },
    });
    return rows.map((row) => ({
      id: row.id,
      informasiId: row.informasiId,
      userId: row.userId,
      umkmId: row.umkmId,
      waktuAkses:
        row.getWaktuAkses() instanceof Date
          ? row.getWaktuAkses().toISOString()
          : String(row.getWaktuAkses()),
    }));
  }
}
