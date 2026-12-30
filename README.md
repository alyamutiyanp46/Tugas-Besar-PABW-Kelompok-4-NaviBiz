# NaviBiz — Tugas Besar PABW

Aplikasi NaviBiz dengan **frontend multi-role** (Vite, 5 entry HTML) dan **backend NestJS + TypeORM + Supabase (PostgreSQL)**. Role **Konsumen** dan **Pemilik UMKM** sudah tersambung penuh ke backend; Admin/Pemerintah dan Calon Pemilik UMKM masih memakai data mock di frontend.

```
tubes/
├── frontend/            # Vite multi-page: picker, konsumen, pemilik UMKM, admin-pemerintah, calon-pemilik
│   ├── index.html       # Pemilih role
│   ├── konsumen.html    # React + TypeScript (src/konsumen)
│   ├── pemilik-umkm.html# React (src/pemilik-umkm)
│   ├── admin-pemerintah.html
│   └── calon-pemilik.html
├── backend/             # NestJS 12 + TypeORM + Supabase/PostgreSQL (REST API + JWT)
├── .htaccess            # Rewrite XAMPP ke frontend/dist (multi-page)
└── README.md
```

## Prasyarat

- Node.js 20 atau lebih baru (diuji di Node 25) dan npm
- Project **Supabase** (PostgreSQL) — buat di [supabase.com](https://supabase.com), lalu salin connection string **Session pooler (port 5432)** ke `backend/.env` sebagai `SUPABASE_DB_URL`.

## 1. Menjalankan Backend (NestJS)

```bash
cd backend
npm install
cp .env.example .env     # Windows: copy .env.example .env
# isi SUPABASE_DB_URL di .env dengan connection string Session pooler Supabase
npm run start:dev
```

- API: <http://localhost:3000/api>
- Dokumentasi Swagger: <http://localhost:3000/api/docs>
- Health check: <http://localhost:3000/api/health>

Saat pertama kali jalan, TypeORM (`DB_SYNCHRONIZE=true`) membuat tabel di schema `public` Supabase dan `SeedService` mengisi data awal: 9 UMKM + 28 produk + pesanan demo untuk Konsumen, ditambah 1 toko demo `Warung Bu Sari` + produk/transaksi/forum untuk Pemilik UMKM. Untuk reset data, kosongkan tabel di Supabase (atau buat project baru) lalu jalankan ulang backend. Skema manual tersedia di `backend/supabase/schema.sql` bila ingin memakai `DB_SYNCHRONIZE=false`.

## 2. Menjalankan Frontend (React + Vite)

```bash
cd frontend
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev
```

Buka <http://127.0.0.1:5173/> lalu pilih role, atau langsung:

- Konsumen: <http://127.0.0.1:5173/konsumen.html#/masuk>
- Pemilik UMKM: <http://127.0.0.1:5173/pemilik-umkm.html#/login>
- Admin & Pemerintah: <http://127.0.0.1:5173/admin-pemerintah.html#/login> (mock)
- Calon Pemilik UMKM: <http://127.0.0.1:5173/calon-pemilik.html#/login> (mock)

`frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

- Konsumen & Pemilik UMKM memakai backend NestJS (`VITE_API_URL`).
- Admin/Pemerintah & Calon Pemilik UMKM tetap memakai mock kecuali `VITE_USE_MOCK=false`.
- Vite juga mem-proxy `/api` ke `http://localhost:3000` bila `VITE_API_URL=/api`.

## Akun Demo

| Role | Kredensial |
| --- | --- |
| Konsumen | Email `budi.setiawan@example.com`, WhatsApp `81234567890`, password `password123` |
| Pemilik UMKM | Email `sari.dewi@example.com`, password `password123` (toko `Warung Bu Sari`) |
| Admin | Email `admin@navibiz.id`, password `password123` |
| Pemerintah | Mock: email valid apa saja + password minimal 8 karakter |
| Calon Pemilik UMKM | Mock: daftar akun baru atau tombol Google demo |

Pemilik UMKM juga bisa mendaftar akun baru di aplikasi; setelah daftar akan masuk ke langkah setup toko, lalu produk yang dibuat langsung muncul di katalog Konsumen.

## Integrasi Konsumen ↔ Pemilik UMKM

- `POST /api/auth/register` menerima field Konsumen (`name`, `phone`) maupun Pemilik UMKM (`full_name`, `whatsapp_number`, `password_confirmation`, `role: "umkm"`).
- `POST /api/auth/login` menerima `{ phone, email, password }` (Konsumen) atau `{ email, password }` (Pemilik UMKM).
- Toko milik Pemilik UMKM otomatis dibuatkan baris UMKM di katalog Konsumen; produk yang aktif (`is_active = true`) tampil di `GET /api/umkm/:umkmId/products`, dan produk yang dinonaktifkan tidak tampil.
- Endpoint Pemilik UMKM: `/api/store`, `/api/products`, `/api/transactions`, `/api/forum`, `/api/chat`, serta Modul 4: `/api/owner/pesanan`, `/api/owner/feedback`, `/api/pembinaan` (detail di [`backend/README.md`](backend/README.md)).
- Modul 4 (Transaksi dan Layanan Konsumen) sudah lengkap di backend: `GET /api/beranda`, `/api/umkm`, `/api/keranjang`, `/api/orders`, `/api/orders/:id/lacak`, `/api/orders/:id/ulasan`, `/api/orders/:id/laporan`, `/api/notifications`, dan endpoint Pemilik UMKM `/api/owner/pesanan/*` (konfirmasi, pengiriman, status, feedback) — mengikuti sequence diagram SRS Gambar 67, 70, dan 75.
- Seed backend menyertakan pesanan WhatsApp, pesanan selesai + ulasan, laporan masalah, dan informasi pembinaan untuk demo alur Modul 4.

## Build untuk XAMPP (`/PABW/tubes/`)

1. Atur `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```
2. Build: `cd frontend && npm run build` → hasil di `frontend/dist/` berisi 5 file HTML + aset.
3. `.htaccess` di root sudah mengarahkan `/PABW/tubes/` ke `frontend/dist/` (multi-page).
4. Jalankan backend (`cd backend && npm run start:prod` setelah `npm run build`, atau `npm run start:dev`) dan pastikan `CORS_ORIGIN` di `backend/.env` mengizinkan origin XAMPP (default `*`).

## Referensi Lain

- Detail setup Supabase, endpoint, env, dan struktur backend: [`backend/README.md`](backend/README.md)
- Data awal backend berasal dari `frontend/src/konsumen/shared/services/mockDb.ts` (disalin ke `backend/src/database/seed-data.ts`).
