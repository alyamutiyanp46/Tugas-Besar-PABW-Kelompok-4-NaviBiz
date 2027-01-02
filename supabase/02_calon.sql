-- NaviBiz — 02: schema calon (Calon Pemilik UMKM).
-- Sumber: Calon Pemilik UMKM/backend-nest/supabase/migrations/20261231_init_navibiz_schema.sql
-- Perubahan: semua public. -> calon.
-- Jalankan setelah 00_schemas.sql dan 01_pemilik.sql.

-- NaviBiz: migration struktur database + data contoh. Tidak berisi data pengguna atau key.

-- Extension untuk UUID
create extension if not exists "pgcrypto";

-- 1. PROFILES (terhubung ke auth.users Supabase)
create table if not exists calon.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  phone text default '',
  address text default '',
  city text default '',
  avatar_url text,
  role text not null default 'calon_pemilik' check (role in ('calon_pemilik', 'pemilik_umkm', 'konsumen')),
  is_verified boolean not null default true,
  has_completed_quiz boolean not null default false,
  joined_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. QUIZ ANSWERS
create table if not exists calon.quiz_answers (
  user_id uuid primary key references calon.profiles(id) on delete cascade,
  bidang_usaha text not null,
  modal_awal text not null,
  pengalaman text not null,
  waktu_luang text not null,
  lokasi_usaha text not null,
  selected_recommendation_id text,
  updated_at timestamptz not null default now()
);

-- 3. BUSINESS RECOMMENDATIONS (seed master)
create table if not exists calon.business_recommendations (
  id text primary key,
  name text not null,
  sector text not null,
  match_score integer not null default 70,
  summary text not null,
  reasons jsonb not null default '[]'::jsonb,
  estimated_capital text not null,
  estimated_bep text not null,
  image_tone text not null default 'primary',
  is_top_pick boolean not null default false
);

-- 4. ROADMAP PROGRESS
create table if not exists calon.roadmap_progress (
  user_id uuid primary key references calon.profiles(id) on delete cascade,
  current_stage integer not null default 1 check (current_stage between 1 and 6),
  completion_pct integer not null default 0 check (completion_pct between 0 and 100),
  completed_stages jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 5. TAHAP 1: IDE & VALIDASI
create table if not exists calon.ide_validasi (
  user_id uuid primary key references calon.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 6. TAHAP 2 & MODAL: KALKULATOR MODAL
create table if not exists calon.modal_plans (
  user_id uuid primary key references calon.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 7. TAHAP 3 & BUSINESS PLAN
create table if not exists calon.business_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references calon.profiles(id) on delete cascade,
  nama_usaha text not null default 'Usaha Baruku',
  tagline text not null default '',
  pemilik_name text not null default '',
  jenis_usaha text not null default 'produk',
  kategori_bisnis text not null default 'Kuliner',
  target_pelanggan text not null default '',
  target_model text not null default 'b2c',
  cara_jual_mode text not null default 'keduanya',
  distribusi_mode text not null default 'sendiri',
  saluran_utama jsonb not null default '["whatsapp","instagram"]'::jsonb,
  cara_jual_catatan text not null default '',
  jam_buka text not null default '08:00',
  jam_tutup text not null default '20:00',
  kapasitas_harian integer not null default 50,
  satuan_kapasitas text not null default 'Porsi',
  pengiriman_mode text not null default 'keduanya',
  operasional_catatan text not null default '',
  modal_awal numeric not null default 0,
  untung_per_bulan numeric not null default 0,
  bep_bulan integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 8. TAHAP 4: LEGAL & PERIZINAN
create table if not exists calon.legal_documents (
  user_id uuid not null references calon.profiles(id) on delete cascade,
  doc_key text not null,
  title text not null,
  subtitle text not null default '',
  prioritas text not null default 'Pendukung',
  status text not null default 'Belum diajukan',
  portal_url text default '',
  portal_label text default '',
  file_name text,
  file_path text,
  notes text default '',
  steps jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, doc_key)
);

-- 9. TAHAP 5: PERSIAPAN BUKA
create table if not exists calon.persiapan_buka (
  user_id uuid primary key references calon.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 10. PETA PELUANG USAHA (seed master)
create table if not exists calon.opportunity_areas (
  id text primary key,
  name text not null,
  region text not null,
  category text not null,
  kepadatan text not null,
  kompetitor text not null,
  potensi text not null,
  peluang_title text not null,
  peluang_desc text not null,
  map_x integer not null default 50,
  map_y integer not null default 50,
  tips jsonb not null default '[]'::jsonb
);

-- 11. FORUM KOMUNITAS
create table if not exists calon.forum_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references calon.profiles(id) on delete cascade,
  author_name text not null,
  author_business text not null default 'Calon Wirausaha',
  role_badge text not null default 'CALON PEMILIK',
  category text not null default 'Umum',
  content text not null,
  tags jsonb not null default '[]'::jsonb,
  media_urls jsonb not null default '[]'::jsonb,
  link_url text,
  likes_count integer not null default 0,
  comments_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists calon.forum_poll_options (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references calon.forum_threads(id) on delete cascade,
  label text not null,
  votes integer not null default 0
);

create table if not exists calon.forum_poll_votes (
  thread_id uuid not null references calon.forum_threads(id) on delete cascade,
  user_id uuid not null references calon.profiles(id) on delete cascade,
  option_id uuid not null references calon.forum_poll_options(id) on delete cascade,
  primary key (thread_id, user_id)
);

create table if not exists calon.forum_likes (
  thread_id uuid not null references calon.forum_threads(id) on delete cascade,
  user_id uuid not null references calon.profiles(id) on delete cascade,
  primary key (thread_id, user_id)
);

create table if not exists calon.forum_bookmarks (
  thread_id uuid not null references calon.forum_threads(id) on delete cascade,
  user_id uuid not null references calon.profiles(id) on delete cascade,
  primary key (thread_id, user_id)
);

create table if not exists calon.forum_comments (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references calon.forum_threads(id) on delete cascade,
  user_id uuid not null references calon.profiles(id) on delete cascade,
  author_name text not null,
  author_role text not null default 'CALON PEMILIK',
  content text not null,
  created_at timestamptz not null default now()
);

-- 12. AI CHAT MESSAGES
create table if not exists calon.ai_chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references calon.profiles(id) on delete cascade,
  role text not null check (role in ('user', 'bot')),
  text text not null,
  card jsonb,
  created_at timestamptz not null default now()
);

-- 13. NOTIFICATIONS
create table if not exists calon.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references calon.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Backend NestJS memakai service_role key untuk operasi tervalidasi JWT.
-- Kebijakan RLS di bawah tetap melindungi akses langsung dari client.
-- ============================================================
alter table calon.profiles enable row level security;
alter table calon.quiz_answers enable row level security;
alter table calon.roadmap_progress enable row level security;
alter table calon.ide_validasi enable row level security;
alter table calon.modal_plans enable row level security;
alter table calon.business_plans enable row level security;
alter table calon.legal_documents enable row level security;
alter table calon.persiapan_buka enable row level security;
alter table calon.ai_chat_messages enable row level security;
alter table calon.notifications enable row level security;
alter table calon.forum_threads enable row level security;
alter table calon.forum_comments enable row level security;
alter table calon.forum_likes enable row level security;
alter table calon.forum_bookmarks enable row level security;
alter table calon.forum_poll_options enable row level security;
alter table calon.forum_poll_votes enable row level security;
alter table calon.business_recommendations enable row level security;
alter table calon.opportunity_areas enable row level security;

-- Public read master data
drop policy if exists "Public read recommendations" on calon.business_recommendations;
create policy "Public read recommendations" on calon.business_recommendations for select using (true);
drop policy if exists "Public read opportunities" on calon.opportunity_areas;
create policy "Public read opportunities" on calon.opportunity_areas for select using (true);
drop policy if exists "Public read forum threads" on calon.forum_threads;
create policy "Public read forum threads" on calon.forum_threads for select using (true);
drop policy if exists "Public read forum comments" on calon.forum_comments;
create policy "Public read forum comments" on calon.forum_comments for select using (true);
drop policy if exists "Public read poll options" on calon.forum_poll_options;
create policy "Public read poll options" on calon.forum_poll_options for select using (true);

-- Owner-only policies
drop policy if exists "Own profile" on calon.profiles;
create policy "Own profile" on calon.profiles for select using (auth.uid() = id);
drop policy if exists "Own quiz" on calon.quiz_answers;
create policy "Own quiz" on calon.quiz_answers for all using (auth.uid() = user_id);
drop policy if exists "Own roadmap" on calon.roadmap_progress;
create policy "Own roadmap" on calon.roadmap_progress for all using (auth.uid() = user_id);
drop policy if exists "Own ide" on calon.ide_validasi;
create policy "Own ide" on calon.ide_validasi for all using (auth.uid() = user_id);
drop policy if exists "Own modal" on calon.modal_plans;
create policy "Own modal" on calon.modal_plans for all using (auth.uid() = user_id);
drop policy if exists "Own bplan" on calon.business_plans;
create policy "Own bplan" on calon.business_plans for all using (auth.uid() = user_id);
drop policy if exists "Own legal" on calon.legal_documents;
create policy "Own legal" on calon.legal_documents for select using (auth.uid() = user_id);
drop policy if exists "Own persiapan" on calon.persiapan_buka;
create policy "Own persiapan" on calon.persiapan_buka for all using (auth.uid() = user_id);
drop policy if exists "Own ai chat" on calon.ai_chat_messages;
create policy "Own ai chat" on calon.ai_chat_messages for all using (auth.uid() = user_id);
drop policy if exists "Own notifications" on calon.notifications;
create policy "Own notifications" on calon.notifications for all using (auth.uid() = user_id);
drop policy if exists "Own forum threads write" on calon.forum_threads;
create policy "Own forum threads write" on calon.forum_threads for insert with check (auth.uid() = user_id);
drop policy if exists "Own forum threads delete" on calon.forum_threads;
create policy "Own forum threads delete" on calon.forum_threads for delete using (auth.uid() = user_id);
drop policy if exists "Own forum comments write" on calon.forum_comments;
create policy "Own forum comments write" on calon.forum_comments for insert with check (auth.uid() = user_id);
drop policy if exists "Own forum likes" on calon.forum_likes;
create policy "Own forum likes" on calon.forum_likes for all using (auth.uid() = user_id);
drop policy if exists "Own forum bookmarks" on calon.forum_bookmarks;
create policy "Own forum bookmarks" on calon.forum_bookmarks for all using (auth.uid() = user_id);
drop policy if exists "Own poll votes" on calon.forum_poll_votes;
create policy "Own poll votes" on calon.forum_poll_votes for all using (auth.uid() = user_id);

-- ============================================================
-- SEED DATA AWAL
-- ============================================================
insert into calon.opportunity_areas (id, name, region, category, kepadatan, kompetitor, potensi, peluang_title, peluang_desc, map_x, map_y, tips)
values
  ('area-buah-batu', 'Kecamatan Buah Batu', 'Bandung, Jawa Barat', 'Kuliner', 'Tinggi', 'Sedang', 'A+',
   'Peluang: Cloud Kitchen', 'Pertumbuhan pesat pemesanan online di area kampus dan perkantoran sekitar Buah Batu.', 48, 50,
   '["Fokus paket makan siang hemat Rp15rb–Rp25rb untuk mahasiswa & pekerja.", "Manfaatkan jam sibuk 11.30–13.30 dengan sistem pre-order H-1."]'::jsonb),
  ('area-telkom', 'Kawasan Telkom University', 'Bojongsoang, Bandung', 'Kuliner', 'Tinggi', 'Tinggi', 'A',
   'Peluang: Katering Kos Harian', 'Ribuan mahasiswa rantau mencari langganan makan sehat dan terjangkau.', 28, 32,
   '["Tawarkan langganan mingguan agar arus kas stabil.", "Promosikan di grup komunitas mahasiswa dan kos-kosan."]'::jsonb),
  ('area-ciwastra', 'Area Ciwastra & Margahayu', 'Bandung Timur', 'Jasa', 'Sedang', 'Rendah', 'A',
   'Peluang: Laundry & Antar Jemput', 'Perumahan padat pekerja muda dengan kebutuhan jasa rumah tangga praktis.', 73, 62,
   '["Sediakan layanan antar-jemput gratis radius 2 km.", "Gunakan WhatsApp Business untuk notifikasi pesanan otomatis."]'::jsonb),
  ('area-dago', 'Koridor Dago Atas', 'Bandung Utara', 'Fashion', 'Tinggi', 'Sedang', 'B+',
   'Peluang: Apparel Lokal & Aksesoris', 'Arus wisatawan akhir pekan tinggi dengan minat produk kreatif lokal.', 66, 28,
   '["Tonjolkan cerita brand lokal dan foto produk dengan cahaya alami.", "Kolaborasi pop-up weekend bersama kedai kopi sekitar."]'::jsonb)
on conflict (id) do nothing;

-- ============================================================
-- STORAGE BUCKETS (buat di Dashboard Supabase → Storage):
-- 1. legal-proofs  (Private) — bukti NIB, NPWP, PIRT, Halal
-- 2. forum-media   (Public)  — foto lampiran postingan forum
-- ============================================================

-- Kolom tambahan
alter table calon.profiles add column if not exists district text;
alter table calon.legal_documents add column if not exists review_note text;

-- Role admin dan pemda (akunnya dibuat manual, bukan lewat register)
alter table calon.profiles drop constraint if exists profiles_role_check;
-- Role investor sudah tidak dipakai
update calon.profiles set role = 'konsumen' where role = 'investor';
alter table calon.profiles add constraint profiles_role_check
  check (role in ('calon_pemilik', 'pemilik_umkm', 'konsumen', 'pemda', 'admin'));

-- Status dokumen: Belum diajukan, Menunggu verifikasi, Disetujui, Ditolak
update calon.legal_documents
set status = case when file_path is not null then 'Menunggu verifikasi' else 'Belum diajukan' end
where status not in ('Belum diajukan', 'Menunggu verifikasi', 'Disetujui', 'Ditolak');

-- Hak akses untuk backend
grant usage on schema calon to service_role;
grant select, insert, update, delete on all tables in schema calon to service_role;
grant usage, select on all sequences in schema calon to service_role;
alter default privileges in schema calon grant select, insert, update, delete on tables to service_role;
alter default privileges in schema calon grant usage, select on sequences to service_role;

-- Bucket penyimpanan file
insert into storage.buckets (id, name, public)
values ('legal-proofs', 'legal-proofs', false), ('forum-media', 'forum-media', true)
on conflict (id) do nothing;

-- Kota tidak lagi otomatis "Bandung"
alter table calon.profiles alter column city set default '';
-- Kosongkan "Bandung" bawaan pada akun yang belum pernah mengisi alamat
update calon.profiles set city = ''
where city = 'Bandung' and coalesce(district, '') = '' and coalesce(address, '') = '';