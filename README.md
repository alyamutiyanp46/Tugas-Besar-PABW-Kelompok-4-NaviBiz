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

Semua role NaviBiz digabung dalam satu project Vite multi-page di folder `frontend/`. Tiap role tetap punya bundle HTML/CSS/JS sendiri sehingga tampilannya tidak saling menimpa:

| Entry URL | Role | Branch asal | Teknologi |
|---|---|---|---|
| `/` | Pemilih role (halaman awal) | — | HTML + CSS statis |
| `/admin-pemerintah.html` | Admin & Pemerintah | `zulka` | React 19, Vite, Tailwind CSS |
| `/pemilik-umkm.html` | Pemilik UMKM | `alya` | React 19, Vite, CSS |
| `/konsumen.html` | Konsumen | `davin` | React 19, Vite, TypeScript |
| `/calon-pemilik.html` | Calon Pemilik UMKM | `zalfa` | React 19, Vite, CSS |

Semua aplikasi saat ini berupa **frontend saja**. Data masih mock di dalam kode (array lokal / `localStorage`); belum ada backend, database, atau API sungguhan.

## Cara menjalankan

Dari root repository:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173/` untuk memilih role. Tiap role punya URL sendiri (lihat tabel di atas) dan memakai hash routing (`#/...`) sehingga refresh tidak error 404. Hentikan dengan `Ctrl+C`.

Untuk build produksi:

```bash
npm run build
```

Hasil build ada di `frontend/dist/` berisi 5 file HTML (`index.html`, `admin-pemerintah.html`, `pemilik-umkm.html`, `konsumen.html`, `calon-pemilik.html`) dan aset per role di `frontend/dist/assets/`.

Konfigurasi `.env` diletakkan di `frontend/.env` (salin dari `frontend/.env.example`).

## Akun login mock

| Aplikasi | Cara masuk |
|---|---|
| Admin & Pemerintah | Email valid apa saja + password minimal 8 karakter. Pilih tab **Admin** atau **Pemerintah** di halaman login. |
| Pemilik UMKM | Klik **Daftar Sekarang**, buat akun demo, lalu masuk dengan email dan password tersebut. |
| Konsumen | Akun demo: email `budi.setiawan@example.com`, nomor WhatsApp `81234567890`, password `password123`. Atau daftar baru dengan OTP demo `123456`. |
| Calon Pemilik UMKM | Isi email/nomor WhatsApp dan password minimal 6 karakter, atau gunakan tombol **Masuk dengan Google** (demo). |

## Catatan backend

Folder `frontend/` sudah menyiapkan client API (`src/admin-pemerintah/shared/api/http.js`) dengan variabel `.env`:

```env
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:3000
```

Selama `VITE_USE_MOCK` tidak diset `false`, aplikasi memakai data mock. Perubahan data hanya bertahan sampai halaman di-refresh.
