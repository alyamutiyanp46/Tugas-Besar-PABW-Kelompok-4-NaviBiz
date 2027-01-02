# NaviBiz — Tugas Besar PABW

Aplikasi terintegrasi untuk empat role NaviBiz (Konsumen, Calon Pemilik UMKM, Pemilik UMKM, Admin & Pemerintah) dengan Portal login bersama dan satu project Supabase.

## Struktur Proyek

```
NaviBiz/
├── Portal/frontend/                        # Portal pemilih role + login bersama (Vite, port 5177)
├── Konsumen/
│   ├── backend/                            # NestJS + TypeORM + Supabase (port 3003)
│   └── frontend/                           # Frontend Konsumen
├── Calon Pemilik UMKM/
│   ├── backend-nest/                       # NestJS + supabase-js (port 3001)
│   └── frontend/                           # Frontend Calon Pemilik UMKM
├── Pemilik UMKM/
│   ├── backend/                            # NestJS + supabase-js (port 3002)
│   └── frontend-pemilik-umkm/              # Frontend Pemilik UMKM
├── Admin&Pemerintah/
│   ├── backend-admin-pemerintah/           # NestJS + Prisma (port 3000)
│   └── frontend-admin-pemerintah/          # Frontend Admin & Pemerintah
└── supabase/                               # Skema SQL bersama (00–13) + panduan
```

## Integrasi Utama

- **Login bersama**: Portal mengarahkan pengguna ke frontend role sesuai akun Supabase Auth.
- **Forum bersama**: postingan, komentar, suka, dan bookmark Calon Pemilik UMKM ↔ Pemilik UMKM memakai tabel `public.forum_*`.
- **Pesanan terhubung**: katalog Pemilik UMKM dicerminkan ke schema `konsumen` oleh trigger `supabase/12_shared_orders_bridge.sql`. Pesanan Konsumen masuk ke Pemilik UMKM, dan perubahan status, pengiriman, ulasan, laporan, serta chat tampil di kedua sisi.
- **Feedback & laporan**: ulasan dan laporan masalah dari Konsumen dikelola Pemilik UMKM, lalu solusinya terlihat oleh Konsumen.

## Menjalankan

1. Siapkan project Supabase dan jalankan skrip SQL di `supabase/` secara berurutan (`00_schemas.sql` sampai `13_pesanan_cancel_reason.sql`). Panduan lengkap ada di `supabase/README-SUPABASE.md`.
2. Untuk setiap backend dan frontend:
   ```bash
   npm install
   cp .env.example .env
   ```
   Lalu isi `.env` dengan kredensial Supabase milikmu sendiri. Jangan commit file `.env`.
3. Jalankan backend role (`npm run start:dev` atau `npm run build && node dist/main.js`) dan frontend role (`npm run dev`).
4. Buka Portal di `http://localhost:5177` untuk masuk dan berpindah role.

Detail tiap modul tersedia di README masing-masing folder.
