import type { UserRole } from '@prisma/client';
import type { PrismaService } from '../prisma/prisma.service.js';

export const CATEGORIES = ['Kuliner', 'Fashion', 'Retail', 'Jasa'];
export const CITIES = ['Bandung', 'Cimahi', 'Kabupaten Bandung', 'Kabupaten Bandung Barat'];

// Database memakai istilah laporan APSI; API mengembalikan kode yang dipakai frontend.
const API_TO_DB_ROLE: Record<string, UserRole> = {
  pemasok: 'pemilik_umkm',
  investor: 'calon_pemilik_umkm',
  konsumen: 'konsumen',
  pemilik_umkm: 'pemilik_umkm',
  calon_pemilik_umkm: 'calon_pemilik_umkm',
};

export function toDbRole(apiRole: string): UserRole | null {
  return API_TO_DB_ROLE[apiRole] ?? null;
}

export function toApiRole(dbRole: UserRole): 'pemasok' | 'investor' | 'konsumen' {
  if (dbRole === 'pemilik_umkm') return 'pemasok';
  if (dbRole === 'calon_pemilik_umkm') return 'investor';
  return 'konsumen';
}

export const formatDateId = (date: Date) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(date);

export const toDateOnly = (date: Date) => date.toISOString().slice(0, 10);
export const parseDateOnly = (date: string) => new Date(`${date}T00:00:00.000Z`);

export function timeAgo(date: Date) {
  const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return 'Baru saja';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return formatDateId(date);
}

export async function logActivity(prisma: PrismaService, actorId: string | null, action: string) {
  await prisma.activityLog.create({ data: { actorId, action } });
}
