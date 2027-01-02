-- NaviBiz — 04: akun staf Admin & Pemerintah.
-- Prasyarat:
--   1. npx prisma migrate deploy  (membuat tabel public.* milik Admin/Pemerintah)
--   2. Buat 2 akun di Supabase Authentication -> Users (Auto Confirm):
--        admin@navibiz.id
--        pemerintah@navibiz.id
--   3. Jalankan file ini. UUID diambil otomatis dari auth.users berdasarkan email.
-- Aman dijalankan ulang.

insert into public.profiles (id, name, email, role)
select
  u.id,
  case when lower(u.email) = lower('admin@navibiz.id')
       then 'Admin NaviBiz'
       else 'Dinas Koperasi & UKM' end,
  lower(u.email),
  case when lower(u.email) = lower('admin@navibiz.id')
       then 'admin'::public."StaffRole"
       else 'pemerintah'::public."StaffRole" end
from auth.users u
where lower(u.email) in (lower('admin@navibiz.id'), lower('pemerintah@navibiz.id'))
on conflict (id) do update
set name = excluded.name,
    email = excluded.email,
    role = excluded.role;

insert into public.user_settings (user_id)
select id from public.profiles
on conflict (user_id) do nothing;

-- Cek hasil: harus ada 2 baris (admin & pemerintah).
select id, name, email, role from public.profiles order by role;
