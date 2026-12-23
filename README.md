# NaviBiz WebPro Team

Satu repository Git untuk aplikasi NaviBiz dan pekerjaan anggota tim.

## Branch kerja

- `main`: integrasi tim yang siap dipakai bersama.
- `alya`: pekerjaan Alya.
- `zalfa`: pekerjaan Zalfa.
- `davin`: pekerjaan Davin.
- `zulka`: pekerjaan Zulka.

Anggota membuat perubahan pada branch dengan nama masing-masing, lalu membuka Pull Request menuju `main`. Tinjau perubahan sebelum merge.

Panduan langkah demi langkah tersedia di [Panduan GitHub Tim NaviBiz](Panduan_GitHub_Tim_NaviBiz.docx).

## Struktur aplikasi

Tiap role NaviBiz memiliki aplikasi frontend sendiri di folder terpisah:

| Folder | Role | Branch asal | Teknologi |
|---|---|---|---|
| `frontend-admin-pemerintah/` | Admin & Pemerintah | `zulka` | React 19, Vite, Tailwind CSS |
| `frontend-pemilik-umkm/` | Pemilik UMKM | `alya` | React 18, Vite, Bootstrap, CSS |
| `frontend-konsumen/` | Konsumen | `davin` | React 19, Vite, TypeScript |
| `frontend-calon-pemilik/` | Calon Pemilik UMKM | `zalfa` | React 19, Vite, CSS |

Semua aplikasi saat ini berupa **frontend saja**. Data masih mock di dalam kode (array lokal / `localStorage`); belum ada backend, database, atau API sungguhan.

## Cara menjalankan

Pilih salah satu folder, lalu jalankan:

```bash
cd frontend-admin-pemerintah   # atau folder role lain
npm install
npm run dev
```

Vite menampilkan alamat lokal (biasanya `http://localhost:5173`). Hentikan dengan `Ctrl+C`.

Untuk build produksi:

```bash
npm run build
```

## Akun login mock

| Aplikasi | Cara masuk |
|---|---|
| Admin & Pemerintah | Email valid apa saja + password minimal 8 karakter. Pilih tab **Admin** atau **Pemerintah** di halaman login. |
| Pemilik UMKM | Klik **Daftar Sekarang**, buat akun demo, lalu masuk dengan email dan password tersebut. |
| Konsumen | Akun demo: email `budi.setiawan@example.com`, nomor WhatsApp `81234567890`, password `password123`. Atau daftar baru dengan OTP demo `123456`. |
| Calon Pemilik UMKM | Isi email/nomor WhatsApp dan password minimal 6 karakter, atau gunakan tombol **Masuk dengan Google** (demo). |

## Catatan backend

Folder `frontend-admin-pemerintah/` sudah menyiapkan client API (`src/shared/api/http.js`) dengan variabel `.env`:

```env
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:3000
```

Selama `VITE_USE_MOCK` tidak diset `false`, aplikasi memakai data mock. Perubahan data hanya bertahan sampai halaman di-refresh.
