# NaviBiz — Frontend role Admin dan Pemerintah

React + Vite + Tailwind (JS). Mobile-first (360–430px), di desktop tampil sebagai container mobile di tengah layar.

## Menjalankan
```
npm install
cp .env.example .env
npm run dev
```
Login mock: email valid apa saja + password minimal 8 karakter, pilih tab Admin atau Pemerintah.

## Struktur
```
src/
  shared/            # tokens (tailwind.config.js + index.css), komponen umum, auth, http, hooks, types
    components/      # ui, layout (BottomNavbar, Header), feedback (Loading/Error/Empty), charts, FileUpload
    auth/            # AuthContext + ProtectedRoute (placeholder Supabase Auth/JWT)
    api/http.js      # base URL dari VITE_API_URL, ApiError dengan fieldErrors
    types/entities.js# JSDoc entitas (selaras DTO NestJS / tabel Supabase)
  services/adminService.js   # satu-satunya sumber data UI (mock, VITE_USE_MOCK=false untuk API asli)
  features/admin/    # layout + halaman role ini saja
```

## Catatan penting
- Nilai warna/font di `tailwind.config.js` adalah **perkiraan** dari transkripsi Figma Alya (tidak ada hex pasti). Cukup ubah di satu file itu.
- Icon set: `lucide-react` (asumsi; Figma Alya tidak menyebut nama icon set).
- Desain halaman Admin/Pemerintah belum ada, jadi layout disusun dengan pola Alya (header, kartu statistik, chip, tab, modal konfirmasi merah, bottom sheet). Perlu dicek ulang saat Figma role ini tersedia.

## Endpoint backend yang dibutuhkan (NestJS)
| Method | Path | Keterangan |
|---|---|---|
| POST | /auth/login | Atau Supabase Auth; response berisi JWT + role |
| GET | /admin/dashboard | total pengguna, verifikasi menunggu, UMKM terverifikasi, tren pendaftaran, aktivitas |
| GET | /admin/users | query: role, status, search, page, pageSize |
| GET | /admin/users/:id | detail pengguna |
| PATCH | /admin/users/:id/status | body: status, reason |
| GET | /admin/reports | query: period=daily/weekly/monthly; pendaftaran pengguna dan UMKM, status verifikasi, tren pendaftaran, sebaran UMKM per kategori/kota. Tidak memuat transaksi atau pendapatan. |
| GET/PATCH | /admin/settings | preferensi notifikasi, 2FA |
| POST | /admin/announcements | gambar ke Supabase Storage, simpan URL |

Entitas: `AppUser`, `DashboardSummary`, `ReportSummary`, `StaffUser` (lihat `entities.js`).
Guard server wajib: hanya role `admin` / `pemerintah` boleh mengakses `/admin/*` (RLS Supabase + guard NestJS).
