import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  AppNotificationResponse,
  NotificationCategory,
  NotificationType,
  Paginated,
} from '../common/types.js';
import { newId } from '../common/utils/id.js';
import { paginate } from '../common/utils/pagination.js';
import type {
  ListNotifikasiQueryDto,
  NotifikasiFilter,
} from './dto/list-notifikasi-query.dto.js';
import { Notifikasi } from './entities/notifikasi.entity.js';

export interface KirimNotifikasiInput {
  userId: string;
  kategori: NotificationCategory;
  judul: string;
  isi: string;
  aksiLabel?: string;
  aksiHref?: string;
  ikon?: string;
}

const IKON_DEFAULT: Record<NotificationCategory, string> = {
  pesanan: 'shopping_bag',
  promo: 'local_offer',
  forum: 'forum',
  pelatihan: 'school',
  produk: 'sell',
};

@Injectable()
export class NotifikasiService {
  constructor(
    @InjectRepository(Notifikasi) private readonly notifikasiRepo: Repository<Notifikasi>,
  ) {}

  private keTipe(kategori: NotificationCategory): NotificationType {
    if (kategori === 'pesanan') return 'order';
    if (kategori === 'produk') return 'product';
    return kategori;
  }

  private waktuRelatif(date: Date): string {
    const diffMs = Date.now() - new Date(date).getTime();
    const menit = Math.floor(diffMs / 60000);
    if (menit < 1) return 'Baru Saja';
    if (menit < 60) return `${menit} Menit Lalu`;
    const jam = Math.floor(menit / 60);
    if (jam < 24) return `${jam} Jam Lalu`;
    const hari = Math.floor(jam / 24);
    if (hari === 1) return 'Kemarin';
    return `${hari} Hari Lalu`;
  }

  toResponse(notifikasi: Notifikasi): AppNotificationResponse {
    const kategori = notifikasi.getKategori();
    return {
      id: notifikasi.id,
      type: this.keTipe(kategori),
      kategori,
      title: notifikasi.judul,
      body: notifikasi.isi,
      isi: notifikasi.isi,
      timeAgo: this.waktuRelatif(notifikasi.createdAt),
      read: notifikasi.dibaca,
      dibaca: notifikasi.dibaca,
      actionLabel: notifikasi.aksiLabel ?? undefined,
      actionHref: notifikasi.aksiHref ?? undefined,
      icon: notifikasi.ikon,
      createdAt:
        notifikasi.createdAt instanceof Date
          ? notifikasi.createdAt.toISOString()
          : String(notifikasi.createdAt),
    };
  }

  async kirim(input: KirimNotifikasiInput): Promise<Notifikasi> {
    const notifikasi = this.notifikasiRepo.create({
      id: newId('notif'),
      userId: input.userId,
      kategori: input.kategori,
      judul: input.judul,
      isi: input.isi,
      dibaca: false,
      aksiLabel: input.aksiLabel ?? null,
      aksiHref: input.aksiHref ?? null,
      ikon: input.ikon ?? IKON_DEFAULT[input.kategori],
      createdAt: new Date(),
    });
    return this.notifikasiRepo.save(notifikasi);
  }

  private cocokFilter(kategori: NotificationCategory, filter?: NotifikasiFilter): boolean {
    if (!filter || filter === 'all' || filter === 'semua') return true;
    if (filter === 'order' || filter === 'pesanan') return kategori === 'pesanan';
    if (filter === 'product' || filter === 'produk') return kategori === 'produk';
    if (filter === 'promo') return kategori === 'promo';
    if (filter === 'forum') return kategori === 'forum' || kategori === 'pelatihan';
    if (filter === 'pelatihan') return kategori === 'pelatihan';
    return true;
  }

  /** KN-11 — `PembinaanController.ambilNotifikasi()` pada Gambar 75. */
  async list(
    userId: string,
    query: ListNotifikasiQueryDto,
  ): Promise<Paginated<AppNotificationResponse>> {
    const rows = await this.notifikasiRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    const filter = query.kategori ?? query.type;
    const filtered = rows.filter((row) => this.cocokFilter(row.getKategori(), filter));
    const page = paginate(filtered, query.page, query.pageSize);
    return { ...page, items: page.items.map((row) => this.toResponse(row)) };
  }

  async unreadCount(userId: string): Promise<{ count: number }> {
    const count = await this.notifikasiRepo.count({ where: { userId, dibaca: false } });
    return { count };
  }

  async markRead(userId: string, id: string): Promise<void> {
    const notifikasi = await this.notifikasiRepo.findOne({ where: { id, userId } });
    if (!notifikasi) throw new NotFoundException('Notifikasi tidak ditemukan.');
    if (!notifikasi.dibaca) {
      notifikasi.lihatDetail();
      await this.notifikasiRepo.save(notifikasi);
    }
  }

  async markAllRead(userId: string): Promise<void> {
    await this.notifikasiRepo.update({ userId, dibaca: false }, { dibaca: true });
  }

  async detail(userId: string, id: string): Promise<AppNotificationResponse> {
    const notifikasi = await this.notifikasiRepo.findOne({ where: { id, userId } });
    if (!notifikasi) throw new NotFoundException('Notifikasi tidak ditemukan.');
    if (!notifikasi.dibaca) {
      notifikasi.lihatDetail();
      await this.notifikasiRepo.save(notifikasi);
    }
    return this.toResponse(notifikasi);
  }
}
