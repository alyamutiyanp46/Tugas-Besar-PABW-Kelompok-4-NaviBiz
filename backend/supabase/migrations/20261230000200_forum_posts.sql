create table if not exists public.forum_posts (
  id uuid primary key default gen_random_uuid(),
  author_user_id uuid not null references public.profiles(id) on delete cascade,
  author_name text not null,
  category text not null default 'Umum',
  body text not null check (length(btrim(body)) between 1 and 500),
  tags text[] not null default '{}'::text[],
  image_url text,
  like_count integer not null default 0 check (like_count >= 0),
  created_at timestamptz not null default now()
);
create index if not exists forum_posts_created_at_idx on public.forum_posts(created_at desc);

create table if not exists public.forum_post_likes (
  post_id uuid not null references public.forum_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists forum_post_likes_user_idx on public.forum_post_likes(user_id);

alter table public.forum_posts enable row level security;
alter table public.forum_post_likes enable row level security;
revoke all on public.forum_posts, public.forum_post_likes from anon, authenticated;
grant all on public.forum_posts, public.forum_post_likes to service_role;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('forum-images', 'forum-images', true, 2097152, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];
