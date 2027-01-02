-- NaviBiz — 09: kolom lokasi pendaftaran Pemilik UMKM.
-- Aman dijalankan ulang. Jalankan di Supabase SQL Editor.
--
-- public.profiles : tabel staf Admin/Pemerintah (permintaan tim, aman ditambah).
-- pemilik.profiles: profil Pemilik UMKM yang dipakai backend Pemilik di Desktop.

alter table public.profiles
  add column if not exists kabupaten_kota text,
  add column if not exists kecamatan text;

alter table pemilik.profiles
  add column if not exists kabupaten_kota text,
  add column if not exists kecamatan text;

-- Verifikasi:
select table_schema, table_name, column_name
from information_schema.columns
where table_name = 'profiles'
  and table_schema in ('public', 'pemilik')
  and column_name in ('kabupaten_kota', 'kecamatan')
order by table_schema, column_name;
