-- NaviBiz — 08: verifikasi hasil pemasangan.
-- Jalankan di SQL Editor, Bandingkan hasilnya dengan komentar "HARUS".

-- 1. Tabel per schema. HARUS: public, calon, pemilik, konsumen ada isinya.
select table_schema, count(*) as jumlah_tabel
from information_schema.tables
where table_schema in ('public','calon','pemilik','konsumen')
group by table_schema
order by table_schema;

-- 2. Tidak boleh ada tabel role yang nyasar di public. HARUS: kosong.
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('stores','products','sales','pesanan','keranjang',
                     'quiz_answers','forum_threads','forum_posts','toko','produk');

-- 3. RLS per schema. HARUS: semua rowsecurity = true (kecuali tabel master seed jika ada).
select schemaname, count(*) filter (where rowsecurity) as rls_aktif, count(*) as total
from pg_tables
where schemaname in ('public','calon','pemilik','konsumen')
group by schemaname
order by schemaname;

-- 4. Bucket Storage. HARUS: 5 baris.
select id, public, file_size_limit
from storage.buckets
where id in ('announcements','legal-proofs','forum-media','product-images','forum-images')
order by id;

-- 5. Trigger sinkronisasi. HARUS: 5 trigger.
select tgname, tgrelid::regclass as tabel
from pg_trigger
where tgname like 'trg_navibiz_sync_%'
order by tgname;

-- 6. Akun staf. HARUS: 2 baris (admin, pemerintah).
select id, name, email, role from public.profiles order by role;

-- 7. User gabungan per role. HARUS: terisi setelah ada user dari 3 role.
select role, count(*) as jumlah from public.users group by role order by role;

-- 8. User tanpa sinkronisasi (opsional): baris di sumber yang belum masuk public.users.
select 'calon' as sumber, count(*) as belum_sync
from calon.profiles p left join public.users u on u.id = p.id where u.id is null
union all
select 'pemilik', count(*)
from pemilik.profiles p left join public.users u on u.id = p.id where u.id is null
union all
select 'konsumen', count(*)
from konsumen.users k left join public.users u on u.id = k.auth_user_id
where k.auth_user_id is not null and u.id is null;
