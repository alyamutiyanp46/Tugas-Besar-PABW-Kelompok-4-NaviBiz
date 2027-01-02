import 'dotenv/config';
import { ContentType, LegalDocStatus, LegalDocType, PrismaClient, StaffRole, UserRole, UserStatus } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();
const supabase =
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
    : null;

async function upsertStaff(email: string, name: string, role: StaffRole, localId: string) {
  if (!supabase) {
    await prisma.profile.upsert({ where: { id: localId }, update: { name, email, role }, create: { id: localId, name, email, role } });
    await prisma.userSettings.upsert({ where: { userId: localId }, update: {}, create: { userId: localId } });
    console.log(`Staf lokal siap: ${email} / password123 (${role})`);
    return;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email, password: 'password123', email_confirm: true, user_metadata: { name },
  });
  let id = data.user?.id;
  if (error && !/already/i.test(error.message)) throw error;
  if (!id) {
    const { data: list, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (listError) throw listError;
    id = list.users.find((u) => u.email === email)?.id;
  }
  if (!id) throw new Error(`Gagal membuat akun ${email}`);
  await prisma.profile.upsert({ where: { id }, update: { name, email, role }, create: { id, name, email, role } });
  await prisma.userSettings.upsert({ where: { userId: id }, update: {}, create: { userId: id } });
  console.log(`Staf siap: ${email} / password123 (${role})`);
}

async function main() {
  await upsertStaff('admin@navibiz.id', 'Admin NaviBiz', StaffRole.admin, '00000000-0000-4000-8000-000000000001');
  await upsertStaff('pemerintah@navibiz.id', 'Dinas Koperasi & UKM', StaffRole.pemerintah, '00000000-0000-4000-8000-000000000002');

  await prisma.access.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.training.deleteMany();
  await prisma.program.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.serviceInfo.deleteMany();
  await prisma.businessLegalDocument.deleteMany();
  await prisma.user.deleteMany();

  const names = ['Rina Wulandari', 'Budi Santoso', 'Sari Dewi', 'Dewi Rahayu', 'Agus Purnomo', 'Andi Pratama', 'Siti Aminah', 'Eko Prasetyo', 'Fajar Nugroho', 'Dewi Lestari', 'Hendra Wijaya', 'Maya Anggraini'];
  const biz = ['Toko Sumber Rejeki', 'Batik Nusantara', 'Katering Sehat Dewi', 'Bengkel Pak Agus', 'Kopi Gula Aren', 'Warung Bu Sari', 'Kriya Lokal', 'Laundry Kilat', 'Snack Mantap', 'Fashion Muslimah', 'Toko Maju Jaya', 'Es Teh Segar'];
  const cats = ['Kuliner', 'Fashion', 'Retail', 'Jasa'];
  const cities = ['Bandung', 'Cimahi', 'Kabupaten Bandung', 'Kabupaten Bandung Barat'];
  const day = 86400000;

  await prisma.user.createMany({
    data: names.map((name, i) => ({
      name,
      role: i % 6 === 5 ? UserRole.calon_pemilik_umkm : i % 6 === 4 ? UserRole.konsumen : UserRole.pemilik_umkm,
      businessName: biz[i],
      category: cats[i % 4],
      city: cities[i % 4],
      phone: `+62 812-3456-${7000 + i}`,
      email: `${name.split(' ')[0].toLowerCase()}${i}@email.com`,
      status: i % 4 === 0 ? UserStatus.pending : i % 7 === 6 ? UserStatus.suspended : UserStatus.verified,
      joinedAt: new Date(Date.now() - (11 - i) * 2 * day),
      productCount: 4 + i * 3,
    })),
  });

  const ownerUsers = await prisma.user.findMany({ where: { role: UserRole.pemilik_umkm }, orderBy: { joinedAt: 'asc' } });
  const govId = '00000000-0000-4000-8000-000000000002';
  const banks = ['BCA', 'Mandiri', 'BRI', 'BNI'];
  const nibStatuses = [LegalDocStatus.pending, LegalDocStatus.verified, LegalDocStatus.verified, LegalDocStatus.rejected];
  const npwpStatuses = [LegalDocStatus.pending, LegalDocStatus.verified, LegalDocStatus.pending, LegalDocStatus.verified];
  const rekStatuses = [LegalDocStatus.pending, LegalDocStatus.verified, LegalDocStatus.rejected, LegalDocStatus.verified];
  await prisma.businessLegalDocument.createMany({
    data: ownerUsers.flatMap((u, i) => {
      const reviewedAt = new Date(Date.now() - (i + 1) * 3600000);
      return [
        {
          userId: u.id, type: LegalDocType.nib, number: `8120${String(10000000 + i).padStart(9, '0')}`,
          fileName: 'sertifikat-nib.pdf', status: nibStatuses[i % nibStatuses.length],
          note: nibStatuses[i % nibStatuses.length] === LegalDocStatus.rejected ? 'Nomor NIB tidak terbaca pada dokumen.' : null,
          reviewedBy: nibStatuses[i % nibStatuses.length] === LegalDocStatus.pending ? null : govId,
          reviewedAt: nibStatuses[i % nibStatuses.length] === LegalDocStatus.pending ? null : reviewedAt,
        },
        {
          userId: u.id, type: LegalDocType.npwp, number: `09.123.456.${i}-${String(100 + i).padStart(3, '0')}.000`,
          fileName: 'kartu-npwp.pdf', status: npwpStatuses[i % npwpStatuses.length],
          reviewedBy: npwpStatuses[i % npwpStatuses.length] === LegalDocStatus.pending ? null : govId,
          reviewedAt: npwpStatuses[i % npwpStatuses.length] === LegalDocStatus.pending ? null : reviewedAt,
        },
        {
          userId: u.id, type: LegalDocType.rekening, number: `123${String(4000000 + i * 137).padStart(8, '0')}`,
          bankName: banks[i % banks.length], holderName: u.name, fileName: 'buku-tabungan.pdf',
          status: rekStatuses[i % rekStatuses.length],
          note: rekStatuses[i % rekStatuses.length] === LegalDocStatus.rejected ? 'Nama pemilik rekening tidak sesuai.' : null,
          reviewedBy: rekStatuses[i % rekStatuses.length] === LegalDocStatus.pending ? null : govId,
          reviewedAt: rekStatuses[i % rekStatuses.length] === LegalDocStatus.pending ? null : reviewedAt,
        },
      ];
    }),
  });

  await prisma.training.createMany({
    data: [
      { title: 'Foto Produk untuk UMKM', description: 'Belajar membuat foto produk yang lebih menarik.', eventDate: new Date('2026-12-20T00:00:00Z') },
      { title: 'Pemasaran Digital Dasar', description: 'Mengenal cara memasarkan produk melalui media digital.', eventDate: new Date('2026-12-27T00:00:00Z') },
    ],
  });
  await prisma.program.createMany({
    data: [{ title: 'Legalitas Usaha untuk UMKM', description: 'Pendampingan dasar untuk menyiapkan legalitas usaha.' }],
  });
  await prisma.announcement.createMany({
    data: [{ title: 'Program Pembinaan UMKM Desember', description: 'Pendaftaran program pembinaan dibuka sampai 28 Desember 2026.' }],
  });
  await prisma.serviceInfo.createMany({
    data: [
      { title: 'Pusat Bantuan NaviBiz', description: 'Panduan penggunaan layanan NaviBiz untuk pengguna.' },
      { title: 'Kontak Layanan', description: 'Hubungi Dinas Koperasi dan UKM untuk informasi lebih lanjut.' },
    ],
  });
  await prisma.activityLog.createMany({
    data: [
      { action: 'Pelatihan Foto Produk diakses 8 UMKM', createdAt: new Date(Date.now() - 30 * 60000) },
      { action: 'Program pembinaan UMKM Desember tersedia', createdAt: new Date(Date.now() - 26 * 3600000) },
      { action: 'Admin membuka data pengguna', createdAt: new Date(Date.now() - 10 * 60000) },
      { action: 'Status UMKM diperbarui', createdAt: new Date(Date.now() - 3600000) },
      { action: 'Laporan pendaftaran dibuka', createdAt: new Date(Date.now() - 3 * 3600000) },
    ],
  });

  const users = await prisma.user.findMany({ where: { role: UserRole.pemilik_umkm }, orderBy: { joinedAt: 'asc' } });
  const trainings = await prisma.training.findMany({ orderBy: { eventDate: 'asc' } });
  const programs = await prisma.program.findMany({ orderBy: { createdAt: 'asc' } });
  await prisma.access.createMany({
    data: [
      ...users.slice(0, 8).map((u) => ({ contentType: ContentType.training, contentId: trainings[0].id, userId: u.id })),
      ...users.slice(0, 7).map((u) => ({ contentType: ContentType.training, contentId: trainings[1].id, userId: u.id })),
      ...users.slice(0, 6).map((u) => ({ contentType: ContentType.program, contentId: programs[0].id, userId: u.id })),
    ],
    skipDuplicates: true,
  });
  console.log('Seed selesai.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
