-- NaviBiz — 11: Forum komunitas bersama untuk Calon Pemilik dan Pemilik UMKM.
-- Sebelumnya Calon menulis ke calon.forum_threads dan Pemilik menulis ke
-- pemilik.forum_posts sehingga postingan tidak pernah bertemu. Tabel di bawah
-- ini menjadi satu-satunya sumber data forum untuk kedua role.

create extension if not exists "pgcrypto";

create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  author_user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  author_business text not null default '',
  author_role text not null default 'CALON PEMILIK'
    check (author_role in ('PEMILIK', 'CALON PEMILIK')),
  category text not null default 'Umum',
  content text not null default '',
  tags jsonb not null default '[]'::jsonb,
  media_urls jsonb not null default '[]'::jsonb,
  link_url text,
  like_count integer not null default 0 check (like_count >= 0),
  comments_count integer not null default 0 check (comments_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint forum_posts_content_max_500 check (char_length(btrim(content)) <= 500)
);

create index if not exists shared_forum_posts_created_at_idx
  on public.forum_posts (created_at desc);
create index if not exists shared_forum_posts_category_idx
  on public.forum_posts (category);

create table if not exists public.forum_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  author_role text not null default 'CALON PEMILIK'
    check (author_role in ('PEMILIK', 'CALON PEMILIK')),
  content text not null check (char_length(btrim(content)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists shared_forum_comments_post_idx
  on public.forum_comments (post_id, created_at);

create table if not exists public.forum_likes (
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists shared_forum_likes_user_idx
  on public.forum_likes (user_id);

create table if not exists public.forum_bookmarks (
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists shared_forum_bookmarks_user_idx
  on public.forum_bookmarks (user_id);

create table if not exists public.forum_poll_options (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  label text not null,
  votes integer not null default 0 check (votes >= 0),
  created_at timestamptz not null default now()
);
create index if not exists shared_forum_poll_options_post_idx
  on public.forum_poll_options (post_id);

create table if not exists public.forum_poll_votes (
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  option_id uuid not null references public.forum_poll_options(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists shared_forum_poll_votes_option_idx
  on public.forum_poll_votes (option_id);

-- Lindungi tabel: hanya backend dengan service_role yang boleh mengakses.
alter table public.forum_posts enable row level security;
alter table public.forum_comments enable row level security;
alter table public.forum_likes enable row level security;
alter table public.forum_bookmarks enable row level security;
alter table public.forum_poll_options enable row level security;
alter table public.forum_poll_votes enable row level security;

revoke all on public.forum_posts, public.forum_comments, public.forum_likes,
  public.forum_bookmarks, public.forum_poll_options, public.forum_poll_votes
  from anon, authenticated;

grant usage on schema public to service_role;
grant all on public.forum_posts, public.forum_comments, public.forum_likes,
  public.forum_bookmarks, public.forum_poll_options, public.forum_poll_votes
  to service_role;

-- Bucket lama tetap dipakai; pastikan keduanya tersedia.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('forum-media', 'forum-media', true, 2097152, array['image/jpeg','image/png','image/webp','image/gif']),
  ('forum-images', 'forum-images', true, 2097152, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

-- Pindahkan data forum lama agar postingan yang sudah ada tidak hilang.
insert into public.forum_posts (
  id, author_user_id, author_name, author_business, author_role, category,
  content, tags, media_urls, link_url, like_count, comments_count, created_at, updated_at
)
select
  t.id,
  t.user_id,
  t.author_name,
  coalesce(t.author_business, 'Calon Wirausaha'),
  case when t.role_badge = 'PEMILIK' then 'PEMILIK' else 'CALON PEMILIK' end,
  coalesce(t.category, 'Umum'),
  coalesce(t.content, ''),
  coalesce(t.tags, '[]'::jsonb),
  coalesce(t.media_urls, '[]'::jsonb),
  t.link_url,
  coalesce(t.likes_count, 0),
  coalesce(t.comments_count, 0),
  t.created_at,
  t.created_at
from calon.forum_threads t
on conflict (id) do nothing;

insert into public.forum_poll_options (id, post_id, label, votes)
select o.id, o.thread_id, o.label, coalesce(o.votes, 0)
from calon.forum_poll_options o
on conflict (id) do nothing;

insert into public.forum_likes (post_id, user_id)
select l.thread_id, l.user_id
from calon.forum_likes l
on conflict (post_id, user_id) do nothing;

insert into public.forum_bookmarks (post_id, user_id)
select b.thread_id, b.user_id
from calon.forum_bookmarks b
on conflict (post_id, user_id) do nothing;

insert into public.forum_comments (
  id, post_id, user_id, author_name, author_role, content, created_at
)
select
  c.id, c.thread_id, c.user_id, c.author_name,
  case when c.author_role = 'PEMILIK' then 'PEMILIK' else 'CALON PEMILIK' end,
  c.content, c.created_at
from calon.forum_comments c
on conflict (id) do nothing;

insert into public.forum_poll_votes (post_id, user_id, option_id)
select v.thread_id, v.user_id, v.option_id
from calon.forum_poll_votes v
on conflict (post_id, user_id) do nothing;

insert into public.forum_posts (
  id, author_user_id, author_name, author_business, author_role, category,
  content, tags, media_urls, link_url, like_count, comments_count, created_at, updated_at
)
select
  p.id,
  p.author_user_id,
  p.author_name,
  coalesce((select s.store_name from pemilik.stores s where s.owner_user_id = p.author_user_id limit 1), 'Pemilik UMKM'),
  'PEMILIK',
  coalesce(p.category, 'Umum'),
  coalesce(p.body, ''),
  coalesce(to_jsonb(p.tags), '[]'::jsonb),
  case when p.image_url is not null and btrim(p.image_url) <> ''
    then jsonb_build_array(p.image_url) else '[]'::jsonb end,
  null,
  coalesce(p.like_count, 0),
  0,
  p.created_at,
  p.created_at
from pemilik.forum_posts p
on conflict (id) do nothing;

insert into public.forum_likes (post_id, user_id)
select l.post_id, l.user_id
from pemilik.forum_post_likes l
on conflict (post_id, user_id) do nothing;

-- Nilai hitungan disamakan dengan isi tabel relasi setelah migrasi.
update public.forum_posts p
set like_count = (select count(*) from public.forum_likes l where l.post_id = p.id),
    comments_count = (select count(*) from public.forum_comments c where c.post_id = p.id);
