-- NaviBiz — 07: penghubung akun konsumen ke Supabase Auth (tahap lanjut).
-- Jalankan kapan saja setelah 03_konsumen.sql.

-- 1. Pastikan kolom ada (03 sudah menambahkannya; ini pengaman).
alter table konsumen.users add column if not exists auth_user_id uuid;
create unique index if not exists users_auth_user_id_key
  on konsumen.users (auth_user_id) where auth_user_id is not null;

-- 2. Lihat akun konsumen yang belum terhubung ke Supabase Auth.
select id, name, email, phone, role
from konsumen.users
where auth_user_id is null
order by "createdAt";

-- 3. Jika akun dengan email sama sudah dibuat di Supabase Authentication -> Users,
--    hubungkan otomatis lewat SQL berikut:
update konsumen.users k
set auth_user_id = a.id
from auth.users a
where k.auth_user_id is null
  and lower(k.email) = lower(a.email);

-- 4. Akun yang belum punya pasangan di auth.users perlu dibuatkan lewat
--    Supabase Admin API (createUser) atau skrip migrasi backend konsumen:
--      cd ~/Desktop/NaviBiz/Konsumen/backend
--      AUTH_MIGRATION_TEMP_PASSWORD="PasswordSementara123" npm run auth:migrate
--    Password hash bcrypt lama TIDAK bisa dipindah; beri password sementara
--    atau kirim link reset. Setelah terhubung, trigger 05 akan mengisi public.users.
