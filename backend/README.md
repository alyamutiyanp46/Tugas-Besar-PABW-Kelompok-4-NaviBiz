# NaviBiz API — scope Alya

Backend REST berbasis NestJS dan Supabase untuk registrasi/akun/onboarding serta operasi toko UMKM. Aplikasi ini sengaja berada di folder `backend/`; frontend dan folder role anggota lain tidak diubah.

## Referensi branch yang diperiksa

Head branch yang diambil dari GitHub:

| Branch | Commit head | Folder frontend |
| --- | --- | --- |
| `alya` | `61a0afd30a91003103c98adc3a060e59d9e51d9e` | `frontend-pemilik-umkm` |
| `davin` | `3cb64287d8ac7791f31cdb0b2d63b20f90ab32f1` | `frontend-konsumen` |
| `zalfa` | `79bf79dfdcd8df3e8ee6322ab3aa8d80c25be914` | `frontend-calon-pemilik` |

Sequence diagram, Canva, dan dokumen OneDrive belum dapat dibaca dari sesi pengerjaan. Detail alur yang belum terlihat di frontend tidak diasumsikan sebagai fakta; alur API di bawah ini mengikuti kontrak service frontend branch tersebut.

## Persiapan Supabase

1. Buat proyek Supabase, lalu salin `SUPABASE_URL`, publishable/anon key, dan **service role key** dari Project Settings → API ke `backend/.env` berdasarkan `.env.example`.
2. Di SQL Editor Supabase, jalankan isi `supabase/migrations/20261229000100_navibiz_alya.sql`.
3. Aktifkan Phone Auth SMS dan atur provider/OTP template di Authentication → Providers → Phone. OTP nyata memerlukan provider SMS yang dikonfigurasi oleh pemilik proyek.
4. Atur konfirmasi email untuk PU-01 sesuai alur yang disetujui. Saat konfirmasi email Supabase aktif, API mengembalikan `requiresEmailConfirmation`; halaman Alya sekarang belum punya langkah konfirmasi email.
5. Setujui origin frontend di `CORS_ORIGINS`. Jangan memasukkan service role key ke frontend atau commit file `.env`.

Migration membuat profil Supabase Auth, kategori usaha, toko, produk, sales, sale items, transaksi, histori pergerakan stok, policies RLS, trigger profil/stock, serta RPC transaksi kasir atomik. Bucket `product-images` dibuat public-read dan write hanya untuk pemilik folder toko.

## Menjalankan lokal

```powershell
cd backend
Copy-Item .env.example .env
# Isi backend/.env dengan key proyek Supabase
npm install
npm run start:dev
```

Health check: `GET http://localhost:3002/health`.

## API

Path menerima prefix `/api` atau root agar cocok dengan base URL pada frontend branch.

| Use case | Endpoint |
| --- | --- |
| PU-01 daftar pemilik UMKM | `POST /api/auth/register` dengan `full_name`, `email`, `whatsapp_number`, `password`, `password_confirmation` |
| PU-02 kategori dan setup toko | `GET /api/store/categories`, `GET/POST/PUT/PATCH /api/store` |
| CP-01 daftar + OTP | `POST /api/auth/register` dengan `role: calon_pemilik`, lalu `POST /api/auth/verify-otp` dengan `phone` dan `otp` |
| KN-01 daftar + OTP | `POST /api/auth/register`, lalu `POST /api/auth/register/verify` dengan `phone` dan `code` |
| CP-14 profil/upgrade role | `GET/PATCH /api/profile/me`, `POST /api/profile/upgrade-role` |
| PU-17 pengaturan toko/akun | `GET/PUT/PATCH /api/store`, `GET/PATCH /api/users/me/settings` |
| KN-12 profil/pengaturan akun | `GET/PATCH /api/users/me`, `GET/PATCH /api/users/me/settings` |
| PU-04 dashboard | `GET /api/dashboard/summary` |
| PU-05 pencatatan penjualan kasir | `POST /api/sales` dengan daftar item; RPC mengunci dan mengurangi stok dalam transaksi DB |
| PU-09 riwayat transaksi | `GET/DELETE /api/transactions[/:id]` |
| PU-10/11 produk | `GET/POST/PUT/DELETE /api/products[/:id]`; unggah multipart field `image` |
| PU-12 restock | `PUT /api/products/:id` dengan `stock`; trigger menyimpan perubahan ke `product_stock_movements` |
| PU-14 laporan | `GET /api/transactions/chart?period=daily|weekly|monthly` |

Semua endpoint data privat perlu `Authorization: Bearer <Supabase access token>`. Server melakukan pemeriksaan token dan kepemilikan toko sebelum mengakses data menggunakan service role. RLS tetap dipasang untuk akses langsung dari Supabase.

## Batas integrasi yang ditemukan

- Form registrasi Alya branch `alya` masih memakai `registerDemoAccount()` di `localStorage`; backend tidak dapat mengambil alih penyimpanan akun itu tanpa perubahan frontend.
- Registrasi PU-01 saat ini tidak memanggil backend. Jika Supabase mewajibkan konfirmasi email, UI juga belum menangani status `requiresEmailConfirmation`.
- Frontend Davin head saat ini menyelesaikan registrasi langsung dan tidak memanggil layar OTP. Frontend Zalfa masih memiliki layar OTP, tetapi request verifikasinya mengirim OTP tanpa nomor telepon. Endpoint OTP backend membutuhkan nomor telepon untuk memverifikasi challenge Supabase; request Zalfa perlu menyertakan `phone` untuk bisa terhubung.
- Halaman kasir Alya saat ini mengirim transaksi ringkas ke `/transactions` tanpa product IDs. Endpoint tersebut menyimpan ledger; untuk mengurangi stok secara aman, UI perlu mengirim line items ke `/sales`.
- Dashboard, auth, toko, produk, transaksi, upload, dan OTP real memerlukan migrasi serta `.env` Supabase. Tanpa project URL/keys dan provider SMS, koneksi live dan verifikasi OTP tidak dapat diuji dari workspace ini.

## Pemeriksaan

Jalankan `npm run build` untuk pemeriksaan TypeScript. Uji use case terhubung Supabase membutuhkan proyek Supabase aktif, migrasi yang sudah dijalankan, key server, serta provider SMS; jangan menganggap mode frontend mock sebagai uji backend.
