# NaviBiz — Satu Supabase untuk Semua Role

Panduan ini menyatukan Admin/Pemerintah, Calon Pemilik UMKM, Pemilik UMKM, dan Konsumen ke satu project Supabase (`navibiz`).

## Arsitektur

| Area | Schema | Backend | Port backend | Port frontend |
|---|---|---|---|---|
| Admin & Pemerintah | `public` | NestJS + Prisma | 3000 | 5173 |
| Calon Pemilik UMKM | `calon` | NestJS + supabase-js | 3001 | 5174 |
| Pemilik UMKM | `pemilik` | NestJS + supabase-js | 3002 | 5175 |
| Konsumen | `konsumen` | NestJS + TypeORM | 3003 | 5176 |

Semua role memakai `auth.users` Supabase. `public.users` adalah tabel gabungan user 3 role untuk Admin/Pemerintah, diisi otomatis oleh trigger di `05_sync_users.sql`.

```text
auth.users
 ├─ public.profiles        staf admin / pemerintah (enum admin | pemerintah)
 ├─ calon.profiles         calon pemilik
 ├─ pemilik.profiles       pemilik UMKM
 └─ konsumen.users         konsumen (auth_user_id menyusul di tahap akhir)
        │
        └─ trigger sinkronisasi ──► public.users
```

Bucket Storage (global): `announcements`, `legal-proofs`, `forum-media`, `product-images`, `forum-images`.

## Prasyarat

1. Project Supabase baru yang masih kosong, bernama `navibiz` (region Singapore).
2. Node.js dan npm terpasang.
3. Backup folder proyek:
   ```bash
   cp -R ~/Desktop/NaviBiz ~/Desktop/NaviBiz-backup-$(date +%Y%m%d)
   ```

## Langkah 1 — Isi `.env` backend Admin

Ambil 5 nilai dari Supabase:

- **Project Settings → API**: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Project Settings → Database → Connection string → ORM (Prisma)**: `DATABASE_URL` (port 6543) dan `DIRECT_URL` (port 5432)

Edit `Admin&Pemerintah/backend-admin-pemerintah/.env` mengikuti `.env.example` terbaru. Hapus baris `AUTH_MODE="local"` dan key lokal. Jangan kirim isi `.env` ke chat atau Git.

Jika password database mengandung `@ # / ?`, URL-encode dulu (`@` → `%40`).

## Langkah 2 — Tabel Admin/Pemerintah di `public`

```bash
cd ~/Desktop/NaviBiz/"Admin&Pemerintah"/backend-admin-pemerintah
npx prisma migrate deploy
```

Tabel `user_reports` untuk fitur laporan masuk dibuat oleh migrasi `prisma/migrations/20270101000000_add_user_reports`. Jika project sudah pernah di-`prisma migrate deploy` sebelumnya, cukup jalankan ulang perintah yang sama untuk menerapkan migrasi baru.

Opsional untuk project kosong (seed data demo + akun staf):

```bash
npx prisma db seed
```

Peringatan: seed menghapus `public.users`, pelatihan, program, pengumuman, dan data admin lain. Hanya jalankan sekali di project kosong sebelum user role mendaftar.

Jika memilih buat akun staf manual: buat `admin@navibiz.id` dan `pemerintah@navibiz.id` di **Authentication → Users → Add user** (centang Auto Confirm User), lalu jalankan `04_admin_staff.sql` setelahnya. File itu mengambil UUID otomatis dari `auth.users`.

## Langkah 3 — Jalankan SQL berurutan

Buka **SQL Editor → New query**, tempel isi file satu per satu sesuai urutan. Semua file berada di `~/Desktop/NaviBiz/supabase/`.

| Urutan | File | Isi |
|---|---|---|
| 1 | `00_schemas.sql` | Schema `private`, `calon`, `pemilik`, `konsumen` |
| 2 | `01_pemilik.sql` | Tabel, RPC, RLS, trigger auth pemilik, bucket `product-images` dan `forum-images` |
| 3 | `02_calon.sql` | Tabel, seed, RLS, role check, bucket `legal-proofs` dan `forum-media` |
| 4 | `03_konsumen.sql` | Tabel konsumen + kolom `auth_user_id` |
| 5 | `04_admin_staff.sql` | Baris `public.profiles` untuk 2 akun staf |
| 6 | `05_sync_users.sql` | Trigger sinkronisasi 3 role → `public.users` + backfill |
| 7 | `06_storage.sql` | Pastikan 5 bucket ada dengan limit yang benar |
| 8 | `07_konsumen_auth.sql` | Opsional, tahap akhir migrasi akun konsumen |
| 9 | `08_verify.sql` | Verifikasi hasil |

Catatan perubahan dari SQL asli tim:

- Blok Pemilik: semua `public.` → `pemilik.`; trigger `private.handle_new_auth_user()` hanya membuat profil bila metadata berisi `portal: 'pemilik'`.
- Blok Calon: semua `public.` → `calon.`; calon backend sudah membuat profil eksplisit lewat service role.
- Blok Konsumen: `search_path` → `konsumen`; tabel tidak menyentuh `public.users` milik Admin.
- Trigger `on_auth_user_created_navibiz` tidak lagi membuat profil untuk staf, calon, atau konsumen.

## Langkah 4 — Exposed schemas

**Project Settings → API → Exposed schemas**: tambahkan `calon` dan `pemilik` (selain `public`). Ini wajib supaya backend Calon/Pemilik yang memakai supabase-js bisa membaca schema-nya. `konsumen` tidak perlu diekspos karena backend Konsumen langsung konek ke Postgres via TypeORM.

## Langkah 5 — Isi `.env` backend 3 role

Salin `.env.example` menjadi `.env` di masing-masing backend, lalu isi nilai Supabase yang sama.

| Backend | File | Nilai wajib |
|---|---|---|
| Calon | `Calon Pemilik UMKM/backend-nest/.env` | `PORT=3001`, `SUPABASE_DB_SCHEMA=calon`, 3 key Supabase |
| Pemilik | `Pemilik UMKM/backend/.env` | `PORT=3002`, `SUPABASE_DB_SCHEMA=pemilik`, 3 key Supabase |
| Konsumen | `Konsumen/backend/.env` | `PORT=3003`, `DB_SCHEMA=konsumen`, `DB_SYNCHRONIZE=false`, `SUPABASE_DB_URL` (Session pooler port 5432), `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET` |

Contoh:

```bash
cp "Calon Pemilik UMKM/backend-nest/.env.example" "Calon Pemilik UMKM/backend-nest/.env"
cp "Pemilik UMKM/backend/.env.example" "Pemilik UMKM/backend/.env"
cp "Konsumen/backend/.env.example" "Konsumen/backend/.env"
```

`DB_SYNCHRONIZE=false` wajib untuk Konsumen. Jika `true`, TypeORM bisa mengubah tabel schema `konsumen`.

## Langkah 6 — Jalankan backend

Semua backend default port 3000, jadi jalankan di terminal terpisah setelah `.env` benar.

```bash
# Admin/Pemerintah — 3000
cd ~/Desktop/NaviBiz/"Admin&Pemerintah"/backend-admin-pemerintah
npm ci && npm run start:dev
```

```bash
# Calon Pemilik UMKM — 3001
cd ~/Desktop/NaviBiz/"Calon Pemilik UMKM"/backend-nest
npm ci && npm run start:dev
```

```bash
# Pemilik UMKM — 3002
cd ~/Desktop/NaviBiz/"Pemilik UMKM"/backend
npm ci && npm run start:dev
```

```bash
# Konsumen — 3003
cd ~/Desktop/NaviBiz/Konsumen/backend
npm ci && npm run start:dev
```

Cek kesehatan Konsumen:

```bash
curl -s http://localhost:3003/api/health
```

## Langkah 7 — Jalankan frontend

Salin `.env.example` menjadi `.env` di tiap frontend.

```bash
# Admin/Pemerintah — 5173
cd ~/Desktop/NaviBiz/"Admin&Pemerintah"/frontend-admin-pemerintah
cp .env.example .env
npm install
npm run dev
```

```bash
# Calon — 5174 (set VITE_USE_MOCK=false setelah backend 3001 siap)
cd ~/Desktop/NaviBiz/"Calon Pemilik UMKM"/frontend
cp .env.example .env
npm install
npm run dev
```

```bash
# Pemilik — 5175
cd ~/Desktop/NaviBiz/"Pemilik UMKM"/frontend-pemilik-umkm
cp .env.example .env
npm install
npm run dev
```

```bash
# Konsumen — 5176
cd ~/Desktop/NaviBiz/Konsumen/frontend
cp .env.example .env
npm install
npm run dev
```

Frontend Admin sudah punya `.env` (`VITE_ADMIN_USE_MOCK=false`). Folder Admin sebelumnya hanya berisi source; scaffold Vite (`package.json`, `index.html`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`) sudah ditambahkan di folder yang sama.

Catatan: Konsumen/frontend adalah salinan multi-page yang juga memuat halaman admin/calon/pemilik. Untuk pengujian per role, pakai folder frontend masing-masing role. `vite.config.js` Konsumen sudah diarahkan ke backend 3003 dan port 5176.

## Langkah 8 — Uji alur

1. Login Admin di `http://127.0.0.1:5173` (`admin@navibiz.id`) dan Pemerintah (`pemerintah@navibiz.id`). Jika memakai seed, password demo `password123`; ganti setelah demo.
2. Daftar 1 akun Calon di frontend 5174 (atau lewat API `POST http://localhost:3001/api/v1/auth/register`).
3. Daftar 1 akun Pemilik di frontend 5175 (atau `POST http://localhost:3002/api/auth/register`).
4. Daftar 1 akun Konsumen di frontend 5176 (atau lewat API Konsumen).
5. Cek di Admin → Pengguna: 3 user baru harus muncul di `public.users` dengan role `calon_pemilik_umkm`, `pemilik_umkm`, `konsumen`.
6. Login Pemerintah → Data UMKM: hanya boleh melihat role `pemilik_umkm` (API memetakan `pemilik_umkm` → `pemasok`).
7. Jalankan `08_verify.sql` di SQL Editor.

Uji cepat Admin lewat curl:

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@navibiz.id","password":"password123"}' \
  | python3 -c 'import sys,json; print(json.load(sys.stdin)["token"])')

curl -s http://localhost:3000/api/admin/users -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:3000/api/admin/reports?period=weekly -H "Authorization: Bearer $TOKEN"
curl -s http://localhost:3000/api/government/dashboard -H "Authorization: Bearer $TOKEN"
```

Panggilan terakhir harus `403` karena token admin dipakai di endpoint pemerintah. Login dengan akun pemerintah untuk menguji endpoint `/api/government/*`.

## Fitur Laporan Masuk

Laporan bug/keluhan dari 3 role masuk ke tabel `public.user_reports` lalu dibaca Admin dan Pemerintah.

### Database

Jalankan dari folder backend Admin:

```bash
cd ~/Desktop/NaviBiz/"Admin&Pemerintah"/backend-admin-pemerintah
npx prisma migrate deploy
```

Tabel `user_reports` memakai RLS tanpa policy publik, jadi hanya backend (Prisma/service role) yang bisa membaca. Anon key tidak bisa membaca laporan.

### Endpoint

| Method | Endpoint | Akses |
|---|---|---|
| `POST` | `/api/reports` | Publik (tanpa token), dari 3 frontend role |
| `GET` | `/api/admin/reports/inbox` | Admin, semua role |
| `PATCH` | `/api/admin/reports/inbox/:id` | Admin |
| `GET` | `/api/government/reports/inbox` | Pemerintah, hanya laporan pelapor `pemilik_umkm` |
| `PATCH` | `/api/government/reports/inbox/:id` | Pemerintah, hanya laporan pelapor `pemilik_umkm` |

Query daftar: `status`, `category`, `role` (khusus admin), `search`, `page`, `pageSize`. Response berisi `items`, `total`, `page`, `pageSize`, `summary`.

Body `POST /api/reports`:

```json
{
  "reporterRole": "pemilik_umkm",
  "reporterName": "Nama Pelapor",
  "reporterEmail": "email@contoh.id",
  "reporterPhone": "08123456789",
  "category": "bug",
  "subject": "Judul laporan",
  "message": "Penjelasan masalah minimal 10 karakter",
  "pageUrl": "/settings"
}
```

Nilai `reporterRole`: `pemilik_umkm`, `calon_pemilik_umkm`, `konsumen`.
Nilai `category`: `bug`, `complaint`, `suggestion`, `other`.
Nilai status: `new`, `in_review`, `resolved`, `rejected`.

### Notifikasi Gmail

Email ke Gmail NaviBiz bersifat opsional. Isi di `.env` backend Admin:

```env
RESEND_API_KEY="re_xxxxxxxx"
REPORT_NOTIFY_EMAIL="navibiz@gmail.com"
REPORT_EMAIL_FROM="NaviBiz <onboarding@resend.dev>"
```

Tanpa `RESEND_API_KEY` atau `REPORT_NOTIFY_EMAIL`, laporan tetap tersimpan dengan `email_status='pending'`. Jika pengiriman gagal, laporan tetap tersimpan dengan `email_status='failed'` dan `email_error` berisi alasannya. Database tetap menjadi sumber kebenaran.

### Lokasi UI

| Role | Lokasi form laporan |
|---|---|
| Calon Pemilik UMKM | Profil → Pusat Bantuan & FAQ → kartu "Laporkan Masalah" |
| Pemilik UMKM | Pengaturan → Bantuan & FAQ → kartu "Laporkan Masalah" |
| Konsumen | Profil → Pusat Bantuan → kartu "Laporkan Masalah" |
| Admin | Sidebar → Laporan Masuk |
| Pemerintah | Sidebar → Laporan UMKM |

Frontend memakai `VITE_REPORT_API_URL` (default `http://localhost:3000/api`) untuk mengirim laporan ke backend Admin.

## Konsumen Pindah ke Supabase Auth

Sejak tahap ini, login/register akun Konsumen memakai Supabase Auth (email + password), lalu akun lokal di `konsumen.users` dihubungkan lewat kolom `auth_user_id`. Backend tetap mengeluarkan JWT sesi sendiri (7 hari) agar semua endpoint yang ada tidak berubah, dan guard menerima baik JWT lokal maupun access token Supabase.

### 1. Isi `.env` backend Konsumen

```env
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<anon / publishable key>
SUPABASE_SERVICE_ROLE_KEY=<service_role / secret key — hanya di backend>
```

`SUPABASE_SERVICE_ROLE_KEY` jangan pernah ditaruh di frontend. Bila `SUPABASE_URL`, `SUPABASE_ANON_KEY`, atau `SUPABASE_SERVICE_ROLE_KEY` kosong (atau `AUTH_MODE=local`), backend otomatis kembali memakai login bcrypt lokal.

### 2. Migrasi akun lama

Hash password bcrypt lama tidak bisa dipindah ke Supabase Auth. Jalankan skrip migrasi sekali dari folder `Konsumen/backend`:

```bash
# lihat daftar akun yang belum terhubung (tidak mengubah data)
npm run auth:migrate -- --dry-run

# tautkan akun yang sudah ada di Supabase Auth, dan buat akun baru dengan password sementara
AUTH_MIGRATION_TEMP_PASSWORD="PasswordSementara123" npm run auth:migrate
```

Cara kerja skrip:

1. Email yang sudah ada di Supabase Authentication (`auth.users`) hanya ditautkan `auth_user_id`-nya.
2. Email yang belum ada dibuatkan akun Supabase Auth (`email_confirm=true`, metadata role `konsumen`) memakai `AUTH_MIGRATION_TEMP_PASSWORD`.
3. Semua akun yang tertaut otomatis memicu trigger `public.users` (lihat 05).

Setelah migrasi, minta pengguna login dengan password sementara lalu ganti/reset password lewat Supabase.

### 3. Izinkan URL reset password

Di Supabase Dashboard → **Authentication → URL Configuration → Redirect URLs**, tambahkan URL frontend Konsumen:

```text
http://localhost:5176/
```

Di `.env` backend Konsumen, `PASSWORD_RESET_REDIRECT_URL` defaultnya `http://localhost:5176/`. Ganti nilainya dengan URL produksi saat deploy (daftarkan juga di Supabase).

### 4. Perilaku setelah mode Supabase aktif

- `POST /api/auth/login` memverifikasi email + password ke Supabase Auth. Akun lokal yang belum punya `auth_user_id` ditautkan otomatis saat login pertama berhasil.
- `POST /api/auth/register` membuat user di Supabase Auth (langsung terkonfirmasi) lalu membuat baris `konsumen.users` dengan `auth_user_id`. Jika penyimpanan lokal gagal, user Supabase Auth dihapus lagi (rollback).
- `PATCH /api/users/me` yang mengubah email juga memperbarui email di Supabase Auth agar login tetap cocok.
- `POST /api/auth/change-password` (wajib login) memverifikasi password saat ini lalu mengganti password di Supabase Auth (atau bcrypt saat mode lokal). UI: Profil → Ubah Password.
- `POST /api/auth/forgot-password` mengirim link reset via Supabase Auth (pesan selalu generik). UI: halaman masuk → "Lupa password?" → `/lupa-password`.
- `POST /api/auth/reset-password` menerima access token recovery dari link email lalu mengganti password di Supabase Auth. UI: `/reset-password` (token di hash URL dipindahkan ke sessionStorage oleh `main.jsx`).
- `POST /api/auth/google` tetap mode demo lokal.
- Akun lama yang belum dimigrasi akan mendapat pesan "Akun belum terhubung ke Supabase Auth" saat login.

## Sinkronisasi `public.users`

Trigger di `05_sync_users.sql`:

- `calon.profiles` insert/update/delete → upsert/hapus `public.users`
- `pemilik.profiles`, `pemilik.stores`, `pemilik.products` → upsert/hapus dengan `business_name`, `category`, `product_count`
- `konsumen.users` (hanya bila `auth_user_id` terisi dan role bukan `admin`) → upsert/hapus

Aturan:

- ID di `public.users` = `auth.users.id`.
- Pemetaan role: `calon_pemilik` → `calon_pemilik_umkm`, `pemilik_umkm` → `pemilik_umkm`, `konsumen` → `konsumen`, `umkm` (konsumen) → `pemilik_umkm`, `admin` (konsumen) dilewati.
- Prioritas: `pemilik_umkm` > `calon_pemilik_umkm` > `konsumen`.
- Email duplikat antar akun berbeda: user baru dilewati dengan `WARNING`, pendaftaran tidak gagal.
- Status verifikasi (`pending`/`verified`/`suspended`) diatur Admin, tidak ditimpa sinkronisasi.

## Masih tahap lanjut

1. **Registrasi Pemilik via OTP WhatsApp**: butuh Supabase Phone provider + penyedia SMS aktif.
2. **Seed konsumen**: backend Konsumen punya `SeedService` yang mengisi data demo di schema `konsumen` (termasuk akun admin lokal sendiri). Akun itu tidak disinkronkan ke `public.users` sampai dijalankan `npm run auth:migrate`.
3. **Email masuk Gmail otomatis (IMAP/Gmail API)**: opsional nanti; saat ini notifikasi keluar lewat Resend dan database tetap sumber kebenaran.

## Troubleshooting

| Gejala | Cek |
|---|---|
| `P1001` / timeout Prisma | `DIRECT_URL` port 5432, password URL-encode |
| Login Admin gagal padahal akun ada | hapus `AUTH_MODE="local"` di `.env` backend Admin |
| Backend Calon error `relation "profiles" does not exist` | `SUPABASE_DB_SCHEMA=calon` dan schema `calon` sudah diekspos di API settings |
| Backend Pemilik error tabel tidak ada | `SUPABASE_DB_SCHEMA=pemilik` dan schema `pemilik` diekspos |
| `permission denied for schema` | jalankan ulang grant di `01_pemilik.sql` / `02_calon.sql` |
| CORS error | origin frontend harus ada di `CORS_ORIGIN`/`CORS_ORIGINS` backend terkait |
| Tabel konsumen hilang/berubah | pastikan `DB_SYNCHRONIZE=false` dan `03_konsumen.sql` sudah jalan |
| Registrasi Pemilik tidak membuat profil | pastikan backend Pemilik mengirim metadata `portal: 'pemilik'` (sudah diubah di `auth.service.ts`) |
| Login Konsumen: "Akun belum terhubung ke Supabase Auth" | jalankan `npm run auth:migrate` di `Konsumen/backend` (isi `AUTH_MIGRATION_TEMP_PASSWORD`) |
| Login Konsumen tiba-tiba pakai bcrypt lokal | pastikan 3 key Supabase terisi di `Konsumen/backend/.env` dan `AUTH_MODE=local` tidak aktif |
| Link reset password Konsumen tidak mengarah ke halaman reset | daftarkan `http://localhost:5176/` di Supabase Redirect URLs dan cek `PASSWORD_RESET_REDIRECT_URL` |
| Lupa password Konsumen 503 | mode Supabase belum aktif (3 key Supabase belum diisi atau `AUTH_MODE=local`) |

## File yang diubah/ditambah

- `supabase/00_schemas.sql` … `08_verify.sql`, `README-SUPABASE.md`
- `Calon Pemilik UMKM/backend-nest/src/supabase/supabase.service.ts` — schema `calon`
- `Pemilik UMKM/backend/src/common/supabase/supabase.service.ts` — schema `pemilik`
- `Pemilik UMKM/backend/src/modules/auth/auth.service.ts` — metadata `portal: 'pemilik'`
- Semua `.env.example` backend dan frontend — port, schema, URL
- `Admin&Pemerintah/frontend-admin-pemerintah/` — scaffold Vite + `.env`
- `Calon Pemilik UMKM/frontend/package.json` — port 5174
- `Pemilik UMKM/frontend-pemilik-umkm/package.json` — port 5175
- `Konsumen/frontend/vite.config.js` — backend 3003, port 5176
- `Admin&Pemerintah/backend-admin-pemerintah/prisma/schema.prisma` + `prisma/migrations/20270101000000_add_user_reports` — model & tabel `user_reports`
- `Admin&Pemerintah/backend-admin-pemerintah/src/reports/*` — endpoint laporan, kotak masuk admin/pemerintah, notifikasi email Resend
- `Admin&Pemerintah/frontend-admin-pemerintah/shared/components/ReportInbox.jsx` — halaman Laporan Masuk / Laporan UMKM
- Form laporan di 3 frontend role: `Calon Pemilik UMKM/frontend/src/services/reportService.js`, `Pemilik UMKM/frontend-pemilik-umkm/src/services/reportService.js`, `Konsumen/frontend/src/konsumen/shared/services/reportService.js` + halaman Bantuan masing-masing
- `Konsumen/backend/src/supabase/*` — klien Supabase Auth + pemetaan token ke user lokal
- `Konsumen/backend/src/auth/auth.service.ts` — login/register lewat Supabase Auth dengan fallback lokal
- `Konsumen/backend/src/common/guards/auth.guard.ts` + `src/chat/sse-auth.guard.ts` — terima JWT lokal atau access token Supabase
- `Konsumen/backend/src/users/*` — kolom `auth_user_id`, tautan otomatis, sinkron email ke Supabase
- `Konsumen/backend/scripts/migrate-konsumen-auth.mjs` — `npm run auth:migrate` untuk migrasi akun lama
- `Konsumen/backend/src/auth/*` + `Konsumen/frontend/src/konsumen/modules/profile/pages/ChangePasswordPage.jsx` — endpoint + UI Ubah Password
- `Konsumen/frontend/src/konsumen/modules/auth/pages/ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, `Konsumen/frontend/src/konsumen/main.jsx` — alur lupa & reset password
