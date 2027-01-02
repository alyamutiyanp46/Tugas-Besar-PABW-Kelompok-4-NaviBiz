# NaviBiz Backend (NestJS + Supabase)

Backend REST API untuk role **Calon Pemilik UMKM — NaviBiz**, disesuaikan 1:1 dengan `frontend/src/services/calonPemilikService.js`.

> Folder `backend/` lama (CodeIgniter 3 + MySQL) tidak dihapus agar tetap aman sebagai arsip.

## 1. Setup Supabase
1. Buat project baru di [https://supabase.com](https://supabase.com).
2. Buka **SQL Editor → New Query**, paste seluruh isi [supabase/schema.sql](./supabase/schema.sql), lalu klik **Run**.
3. Buka **Storage** lalu buat 2 bucket:
   - `legal-proofs` (**Private**)
   - `forum-media` (**Public**)
4. Ambil kunci dari **Project Settings → API**: `Project URL`, `anon public key`, `service_role secret key`.

## 2. Jalankan Backend NestJS
```bash
cd backend-nest
npm install
copy .env.example .env
# Edit .env dan isi SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm run start:dev
```
Server berjalan di `http://localhost:3000/api/v1`.

## 3. Sambungkan Frontend
Di `frontend/.env`:
```env
VITE_API_URL=http://localhost:3000/api/v1
VITE_USE_MOCK=false
```
Lalu restart `npm run dev` di folder `frontend/`.
