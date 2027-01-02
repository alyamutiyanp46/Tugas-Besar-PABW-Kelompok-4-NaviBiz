# NaviBiz Backend (NestJS)

Backend REST API untuk aplikasi NaviBiz — melayani role **Konsumen**, **Pemilik UMKM**, dan **Admin**. Dibuat dengan **NestJS 12**, **TypeORM 1** + **Supabase (PostgreSQL)**, **JWT**, **bcryptjs**, **class-validator**, dan **Swagger**.

Implementasi **Modul 4: Transaksi dan Layanan Konsumen (14 use case)** mengikuti sequence diagram SRS (Gambar 67 Pemesanan, Gambar 70 Pencarian dan Detail UMKM, Gambar 75 Pembinaan dan Notifikasi):

| Kode | Use Case | Controller / Service |
| --- | --- | --- |
| KN-02 | Melihat Halaman Beranda | `PencarianController.ambilBeranda` |
| KN-03 | Mencari dan Memfilter UMKM | `PencarianController.cariUMKM` |
| KN-04 | Melihat Detail UMKM | `PencarianController.detailUMKM` |
| KN-05 | Memilih Produk dan Menambahkan ke Keranjang | `PesananController` + `Keranjang`/`ItemKeranjang` |
| KN-06 | Melakukan Checkout dan Pembayaran | `PesananController.prosesPesanan` + `Pembayaran` |
| KN-07 | Melacak Pesanan | `PesananController.lacakPesanan` |
| KN-08 | Melihat Riwayat Pesanan | `PesananController.daftarPesanan`, `pesanUlang` |
| KN-09 | Memberikan Rating dan Ulasan | `PesananController.beriUlasan` + `Ulasan` |
| KN-10 | Melaporkan Masalah Pesanan | `PesananController.laporkanMasalah` + `LaporanMasalah` |
| KN-11 | Melihat Notifikasi | `PembinaanController.ambilNotifikasi` + `Notifikasi` |
| PU-06 | Mengonfirmasi Pesanan Masuk dan Mengatur Pengiriman | `PesananController.listPesananMasuk`, `konfirmasiPesanan`, `aturPengiriman` |
| PU-07 | Memperbarui Status Pesanan | `PesananController.ubahStatus` |
| PU-08 | Mengantarkan Pesanan kepada Konsumen | `PesananController.perbaruiStatusPengiriman`, `antarPesanan` |
| PU-13 | Menerima Feedback dari Pelanggan | `PesananController.terimaFeedback`, `prosesLaporan` |

## Setup Database Supabase

1. Buat project di [supabase.com](https://supabase.com) (free tier cukup).
2. Buka **Project Settings → Database → Connection string**, pilih tab **URI**, lalu salin connection string **Session pooler** (port `5432`).
   - Contoh: `postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require`
   - Gunakan **Session pooler** (bukan Transaction pooler port `6543`) agar `synchronize` dan koneksi NestJS stabil.
   - Ganti `<password>` dengan password database Supabase (URL-encoded bila mengandung karakter khusus).
3. Salin connection string tersebut ke `backend/.env` sebagai `SUPABASE_DB_URL=...`.
4. Jalankan backend. TypeORM (`DB_SYNCHRONIZE=true`, default) otomatis membuat semua tabel di schema `public`, lalu `SeedService` mengisi data demo secara idempoten.
5. Opsional — buat skema manual lewat **Supabase SQL Editor** (misalnya untuk project Supabase milik PIC admin): buka `supabase/migrations/20261231093551_init_navibiz.sql`, salin seluruh isinya ke SQL Editor, klik **Run**, lalu set `DB_SYNCHRONIZE=false` di `.env`. Migration ini membuat 27 tabel, 4 sequence, dan index yang sama dengan project referensi; RLS aktif tanpa policy sehingga akses data lewat backend (koneksi Postgres/Session pooler). Data demo tetap diisi `SeedService` saat backend start.

### Menyalin Skema ke Project Supabase Lain (PIC Admin)

1. Buka `backend/supabase/migrations/20261231093551_init_navibiz.sql`.
2. Salin seluruh isinya ke **Supabase Dashboard → SQL Editor → New query → Run**.
3. Set `DB_SYNCHRONIZE=false` di `backend/.env` project tujuan.
4. Jalankan backend; `SeedService` mengisi akun dan data demo secara idempoten.

Catatan:
- Migration hanya membuat struktur (27 tabel, 4 sequence, 1 index non-PK); data pengguna dari project asal tidak ikut tersalin.
- RLS aktif tanpa policy. Backend memakai koneksi Postgres `postgres`/Session pooler sehingga tetap bisa membaca/menulis; Supabase Data API (`anon`/`authenticated`) tidak diberi akses.
- Akun admin demo: `admin@navibiz.id` / `password123`.

## Menjalankan

```bash
cd backend
npm install
cp .env.example .env    # Windows: copy .env.example .env
# isi SUPABASE_DB_URL di .env dengan connection string Session pooler Supabase
npm run start:dev
```

- Base URL: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/api/docs`
- Health check: `GET /api/health`

Folder upload (`uploads/`) dibuat otomatis. `SeedService` mengisi data awal secara idempoten per tabel: akun demo, 10 Toko (9 katalog + `Warung Bu Sari`), 32 Produk, ulasan, alamat, pesanan demo, pembayaran, pengiriman, notifikasi, kategori, metode pembayaran/pengiriman, transaksi & forum Pemilik UMKM, pesanan WhatsApp, feedback, serta informasi pembinaan. Untuk reset data, kosongkan tabel di Supabase (atau buat project baru) lalu jalankan ulang backend.

## Environment Variables (`.env`)

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `PORT` | `3000` | Port server |
| `API_PREFIX` | `api` | Prefix global route (`/api/...`) |
| `CORS_ORIGIN` | `*` | Origin frontend yang diizinkan, pisahkan dengan koma, atau `*` |
| `JWT_SECRET` | `navibiz-dev-secret-change-me` | Secret penandatangan JWT — ganti di produksi |
| `JWT_EXPIRES_IN` | `7d` | Masa berlaku token |
| `SUPABASE_DB_URL` | (wajib) | Connection string Postgres Supabase (Session pooler, port 5432). Alias: `DATABASE_URL` |
| `DB_SSL` | `true` | Aktifkan SSL koneksi Postgres (Supabase wajib SSL) |
| `DB_SSL_REJECT_UNAUTHORIZED` | `false` | `false` untuk pooler Supabase; `true` bila memakai CA valid |
| `DB_SCHEMA` | `public` | Schema Postgres yang dipakai |
| `DB_SYNCHRONIZE` | `true` | Buat/selaraskan tabel otomatis dari entity saat boot; set `false` bila memakai migration `supabase/migrations/20261231093551_init_navibiz.sql` |
| `DB_POOL_MAX` | `10` | Maksimum koneksi pool `pg` |
| `DB_CONNECT_TIMEOUT_MS` | `10000` | Timeout koneksi ke Supabase |
| `DB_IDLE_TIMEOUT_MS` | `30000` | Timeout koneksi idle pool |
| `DB_LOGGING` | `false` | Log query TypeORM |
| `UPLOAD_DIR` | `uploads` | Folder penyimpanan gambar upload |
| `APP_URL` | (kosong) | Basis URL publik untuk URL file upload; default dari request |

## Akun Demo

| Role | Kredensial |
| --- | --- |
| Konsumen | Email `budi.setiawan@example.com`, password `password123` |
| Pemilik UMKM | Email `sari.dewi@example.com`, password `password123` (toko `Warung Bu Sari`) |
| Admin | Email `admin@navibiz.id`, password `password123` |

## Auth

- `POST /auth/login` menerima `{ email, password }` untuk semua role (Konsumen, Pemilik UMKM, Admin). Format lama `{ phone, email, password }` tetap didukung.
- `POST /auth/register` menerima field Konsumen (`name`, `phone`, `email`, `password`) atau field Pemilik UMKM (`full_name`, `whatsapp_number`, `email`, `password`, `password_confirmation`, `role: "umkm"`). Role default `konsumen`.
- Respons sesi: `{ accessToken, user }`. `user` memuat `name`/`full_name` dan `phone`/`whatsapp_number` sekaligus agar kompatibel dengan kedua frontend.

Auth memakai header `Authorization: Bearer <accessToken>`. Kolom **Auth** bernilai `-` (publik), `opsional` (dipakai untuk `isFavorite`), atau `wajib`.

### Auth
| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| POST | `/auth/login` | - | Login Konsumen / Pemilik UMKM / Admin → `{ accessToken, user }` |
| POST | `/auth/register` | - | Buat akun langsung (tanpa OTP) → `{ accessToken, user }` |
| POST | `/auth/google` | - | Login Google mode demo (akun demo) |
| POST | `/auth/logout` | - | 204 (JWT stateless) |

### Pengguna, Alamat, Favorit, Upload
| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/users/me` | wajib | Profil + statistik (`totalOrders`, `favorites`, `rewardPoints`) |
| PATCH | `/users/me` | wajib | Update profil `{ name, email, phone, location, avatarUrl? }` |
| GET / PATCH | `/users/me/settings` | wajib | Pengaturan notifikasi & bahasa |
| GET / POST | `/addresses` | wajib | Daftar / tambah alamat (alamat pertama otomatis utama) |
| PATCH / DELETE | `/addresses/:id` | wajib | Ubah / hapus alamat |
| PATCH | `/addresses/:id/primary` | wajib | 204; jadikan alamat utama |
| GET | `/favorites` | wajib | Toko favorit milik user |
| POST | `/favorites/:umkmId` | wajib | Toggle favorit → `{ isFavorite }` |
| POST | `/uploads` | wajib | Multipart field `file` (JPG/PNG/WEBP/GIF, maks 5 MB) → `{ url }` |

## Modul 4 — Pencarian (KN-02, KN-03, KN-04)

| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/beranda` | opsional | KN-02. Query: `lokasi`, `radiusKm`, `limit` → `{ lokasi, kategoriPopuler, umkmTerdekat }` |
| GET | `/umkm` | opsional | KN-03. Query: `search`/`kataKunci`, `category`, `radiusKm`, `openNow`, `sort=terdekat\|rating\|populer`, `page`, `pageSize`. Bila kosong menyertakan `message` |
| GET | `/umkm/:id` | opsional | KN-04. Detail Toko + `produk` + `ulasan` |
| GET | `/categories` | - | Daftar kategori populer |
| GET | `/umkm/:umkmId/products` | - | Produk aktif Toko (`search`, `page`, `pageSize`) |
| GET | `/umkm/:umkmId/products/:productId` | - | Detail produk (termasuk `stock` & `optionGroups`) |
| GET | `/umkm/:umkmId/reviews` | - | Daftar ulasan Toko |

## Modul 4 — Keranjang, Checkout, Pesanan (KN-05..KN-10)

| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/keranjang` | wajib | KN-05. Keranjang + item + `itemCount` + `subtotal` |
| POST | `/keranjang/items` | wajib | Tambah item `{ productId, quantity?, selectedOptions?, notes? }` (varian divalidasi & dihitung di server) |
| PATCH | `/keranjang/items/:id` | wajib | Ubah `quantity`/`notes` (quantity 0 menghapus item) |
| DELETE | `/keranjang/items/:id` | wajib | Hapus item |
| DELETE | `/keranjang` | wajib | Kosongkan keranjang |
| GET | `/keranjang/checkout` | wajib | `tampilkanCheckout()`: ringkasan item, subtotal, ongkir, diskon, total, alamat utama, metode pengiriman & pembayaran |
| POST | `/orders` | wajib | KN-06. `prosesPesanan`: `{ items?, addressId?, deliveryMethod, paymentMethod, simulatePaymentFailure? }`. Bila `items` kosong memakai Keranjang server. Membuat `Pembayaran` → proses → `Pesanan` + `DetailPesanan`. Pembayaran gagal → **402** dan pesanan tidak dibuat. `simulatePaymentFailure: true` untuk menguji alt gagal |
| GET | `/orders` | wajib | KN-08. Query: `status=aktif\|selesai\|dibatalkan`, `page`, `pageSize` |
| GET | `/orders/:id` | wajib | Detail pesanan (termasuk `pengiriman`, `timeline`, `courier`) |
| POST | `/orders/:id/cancel` | wajib | Batalkan pesanan (mengembalikan stok bila sudah dikonfirmasi) |
| GET | `/orders/:id/lacak` | wajib | KN-07. `{ pesanan, pengiriman, status, statusLabel, estimasiTiba, timeline, kurir }` |
| POST | `/orders/:id/pesan-ulang` | wajib | KN-08 alt. Isi ulang Keranjang dari pesanan sebelumnya → `{ keranjang, checkout }` |
| POST | `/orders/:id/ulasan` | wajib | KN-09. `{ rating: 1-5, body\|isi }`; hanya untuk pesanan `selesai`, sekali per pesanan |
| POST | `/umkm/:umkmId/reviews` | wajib | Route lama (kompatibel halaman Pesanan Saya); memilih pesanan `selesai` belum diulas yang memuat UMKM tsb |
| POST | `/orders/:id/laporan` | wajib | KN-10. `{ uraian }` → `LaporanMasalah` dikirim & diproses, respons memuat `solusi` |
| GET | `/orders/:id/laporan` | wajib | Daftar laporan pesanan |
| GET | `/laporan/:id` | wajib | Detail laporan + solusi |

### Notifikasi (KN-11)
| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/notifications` | wajib | Query `type`/`kategori`: `all`, `order`/`pesanan`, `product`/`produk`, `forum` (termasuk pelatihan), `pelatihan`; `page`, `pageSize` |
| GET | `/notifications/unread-count` | wajib | `{ count }` |
| GET | `/notifications/:id` | wajib | Detail notifikasi (menandai dibaca) |
| PATCH | `/notifications/:id/read` | wajib | 204 |
| PATCH | `/notifications/read-all` | wajib | 204 |

Notifikasi dibuat otomatis saat pesanan dibuat/dikonfirmasi/diubah/diantar, ulasan masuk, laporan masuk/diproses, dan informasi pembinaan diterbitkan.

## Modul 4 — Pemilik UMKM (PU-06, PU-07, PU-08, PU-13)

Semua endpoint di bawah wajib login dengan role `umkm` (atau `admin`) dan memakai format respons `{ success: true, message, data }`.

| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/owner/pesanan` | Query `status=masuk\|semua\|diproses\|dikirim\|selesai\|dibatalkan`; daftar pesanan yang memuat produk toko |
| GET | `/owner/pesanan/masuk` | PU-06. Daftar pesanan masuk belum dikonfirmasi, termasuk pesanan WhatsApp |
| POST | `/owner/pesanan/whatsapp` | PU-06. Catat pesanan WhatsApp `{ customerName, customerPhone, items, deliveryMethod?, address?, catatan? }` |
| POST | `/owner/pesanan/:id/konfirmasi` | PU-06. `Pesanan.konfirmasi()` + `Produk.kurangiStok()` otomatis; membuat `Pengiriman` awal untuk metode delivery |
| PUT / POST | `/owner/pesanan/:id/pengiriman` | PU-06. `aturPengiriman(data)`: `{ alamatTujuan?, estimasiTiba?, kurir?, catatan? }` |
| PATCH | `/owner/pesanan/:id/status` | PU-07. `{ status: diproses\|dikirim\|selesai\|dibatalkan }`; pesanan harus sudah dikonfirmasi |
| PATCH | `/owner/pengiriman/:id/status` | PU-08. `{ status: disiapkan\|dalam_pengiriman\|terkirim }`; memperbarui status Pesanan & Pengiriman |
| PATCH | `/owner/pesanan/:id/antar` | PU-08. Alias berdasarkan id pesanan (membuat Pengiriman bila belum ada) |
| GET | `/owner/feedback` | PU-13. `{ toko, rating, totalUlasan, ulasan, laporan }` |
| GET | `/owner/ulasan` / `/owner/laporan` | PU-13. Daftar ulasan / laporan pelanggan |
| PATCH | `/owner/laporan/:id/proses` | Memberikan solusi laporan `{ solusi }` dan mengirim notifikasi ke konsumen |

Status pesanan: `diproses` (belum dikonfirmasi bila `confirmedAt = null`) → `dikirim` → `selesai`, atau `dibatalkan`. Status pengiriman: `disiapkan` → `dalam_pengiriman` → `terkirim`.

## Gambar 75 — Pembinaan dan Notifikasi

| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/pembinaan` | - | Daftar `InformasiPembinaan` terbit + `jumlahAkses` |
| POST | `/pembinaan` | admin | `simpanInformasi(data)` → `InformasiPembinaan.terbitkan()` + notifikasi pelatihan ke semua akun UMKM |
| GET | `/pembinaan/:id` | opsional | `detailPembinaan(id)`; bila akun UMKM membuka, mencatat `AksesPembinaan.catatAkses()` |
| GET | `/pembinaan/:id/akses` | admin | `hitungAkses(id)` → `{ jumlahAkses, jumlahUmkm, waktuAksesTerakhir }` |
| GET | `/pembinaan/:id/akses-detail` | admin | Daftar akses |

## Endpoint Pemilik UMKM (Pendukung)

### Toko
| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/store/categories` | Daftar kategori usaha `{ id, name }` |
| GET | `/store` | Profil toko milik pemilik (`data: null` bila belum setup) |
| POST / PUT / PATCH | `/store` | Simpan/ubah profil toko `{ store_name, address, whatsapp_number, business_category_id, business_category_other?, setup_step?, setup_status? }` |

Saat toko pertama kali disimpan, backend otomatis membuat baris `Toko` di katalog Konsumen (`umkmId` disimpan di toko) dan menyinkronkan nama/kategori/alamat/telepon lewat `Toko.ubahProfil()` dan `Toko.aturWhatsApp()`.

### Produk
| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/products` | Produk aktif milik toko |
| GET | `/products/:id` | Detail produk milik toko |
| POST | `/products` | Tambah produk (JSON atau multipart field `image`) |
| PUT / PATCH / POST | `/products/:id` | Ubah produk (JSON atau multipart field `image`; `POST` dipakai frontend ProductEdit) |
| DELETE | `/products/:id` | Nonaktifkan produk (soft delete `is_active = 0`) |

Field produk: `product_name`, `price`, `stock`, `cost`, `sku`, `category_name`, `icon`, `description`, `image_path`, `is_active`, `image` (file). Produk aktif langsung muncul di katalog Konsumen (`GET /api/umkm/:umkmId/products`).

### Transaksi & Forum
| Method | Path | Keterangan |
| --- | --- | --- |
| GET | `/transactions` | Query: `type=income\|expense`, `date_from`, `date_to` |
| POST | `/transactions` | `{ type, amount, category?, description?, transaction_date? }` |
| GET | `/transactions/chart` | Query `period=daily\|weekly\|monthly` → `{ chart, totals }` |
| GET / DELETE | `/transactions/:id` | Detail / hapus transaksi |
| GET / POST | `/forum` | Daftar / buat postingan |
| GET | `/forum/:id` | Detail postingan |
| PUT | `/forum/:id/like` | `{ likes }` |
| GET / POST | `/forum/:id/comments` | Daftar / tambah komentar |

### Chat Konsumen ↔ Pemilik UMKM
| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/chat/conversations` | wajib | Daftar percakapan (konsumen: miliknya; pemilik UMKM: chat masuk tokonya) |
| POST | `/chat/conversations` | wajib | Buka/buat percakapan. Konsumen: `{ umkmId }`; pemilik UMKM: `{ buyerId }` atau `{ buyerPhone }` |
| GET | `/chat/conversations/:id/messages` | wajib | Detail percakapan + seluruh pesan |
| POST | `/chat/conversations/:id/messages` | wajib | Kirim pesan `{ text }` |
| GET | `/chat/events?token=<JWT>` | token query/header | Stream SSE realtime: event `message` dan `conversation` |

### Metode Pembayaran & Pengiriman
| Method | Path | Auth | Keterangan |
| --- | --- | --- | --- |
| GET | `/payment-methods` | - | Metode pembayaran (`qris`, `transfer`, `cod`) |
| GET | `/delivery-methods` | - | Metode pengiriman + `fee` (`pickup`, `delivery`) |

## Format Error

Error mengikuti format yang dibaca `apiRequest` di frontend:

```json
{
  "message": "Periksa kembali data pendaftaranmu.",
  "fieldErrors": { "email": "Alamat email sudah terdaftar. Silakan masuk." }
}
```

## Struktur `src/`

```
src/
├── main.ts                  # bootstrap, prefix /api, CORS, ValidationPipe, static uploads, Swagger
├── app.module.ts            # ConfigModule, TypeOrmModule, semua modul
├── app.controller.ts        # GET /api/health
├── common/                  # tipe domain (SRS), guard JWT & role, decorator, util
├── database/                # SeedService + seed-data.ts (Konsumen, Pemilik UMKM, Admin, Modul 4)
├── auth/                    # login/register (Konsumen, Pemilik UMKM, Admin), google demo, logout
├── users/                   # profil, statistik, pengaturan
├── pencarian/               # KN-02..KN-04: PencarianController/Service, Toko, Produk, Ulasan, Kategori
├── pesanan/                 # KN-05..KN-10 + PU-06..PU-08 + PU-13: PesananController/Service,
│                            #   Keranjang, ItemKeranjang, Pesanan, DetailPesanan, Pembayaran,
│                            #   Pengiriman, LaporanMasalah
├── pembinaan/               # KN-11 + Gambar 75: PembinaanController/Service, NotifikasiService,
│                            #   Notifikasi, InformasiPembinaan, AksesPembinaan
├── checkout/                # master data PaymentMethod & DeliveryMethod
├── favorites/               # favorit Toko
├── addresses/               # alamat tersimpan
├── uploads/                 # upload gambar (multer)
└── owner/                   # endpoint Pemilik UMKM: store, products, transactions, forum

supabase/migrations/
└── 20261231093551_init_navibiz.sql  # baseline migration Supabase (salin ke SQL Editor)
```

## Perintah

```bash
npm run start:dev   # watch mode
npm run build       # kompilasi ke dist/
npm run start:prod  # jalankan hasil build (node dist/main.js)
npm run lint        # oxlint type-aware
npm test            # unit test (vitest)
npm run test:e2e    # e2e test (pg-mem, emulasi Postgres in-memory — tanpa koneksi Supabase)
```

> Test e2e memakai `pg-mem` (emulasi PostgreSQL) agar bisa berjalan tanpa kredensial Supabase. Untuk menguji koneksi Supabase asli, isi `SUPABASE_DB_URL` di `.env` lalu jalankan server.
