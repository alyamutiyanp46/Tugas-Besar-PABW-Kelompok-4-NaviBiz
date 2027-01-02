-- NaviBiz — 05: sinkronisasi user dari 3 role ke public.users.
-- Prasyarat: 00, 01, 02, 03 sudah jalan dan prisma migrate deploy sudah membuat public.users.
--
-- Aturan:
--   - public.users.id = auth.users.id (calon.profiles.id / pemilik.profiles.id / konsumen.users.auth_user_id)
--   - calon.profiles.role: calon_pemilik -> calon_pemilik_umkm, pemilik_umkm -> pemilik_umkm, konsumen -> konsumen
--   - pemilik.profiles.role: sama seperti di atas
--   - konsumen.users.role: konsumen -> konsumen, umkm -> pemilik_umkm, admin -> dilewati
--   - Prioritas role bila satu akun ada di beberapa sumber: pemilik_umkm > calon_pemilik_umkm > konsumen
--   - Kolom usaha diambil dari pemilik.stores (store_name) + pemilik.business_categories (name)
--     dan product_count dari jumlah produk aktif.
--   - Status verifikasi (pending/verified/suspended) tidak disentuh sinkronisasi; diatur Admin.
--   - Email yang sudah dipakai baris public.users lain dilewati dengan WARNING (tidak menggagalkan pendaftaran).

-- ============================================================
-- 1. Helper upsert
-- ============================================================
create or replace function public.navibiz_upsert_user(
  p_id uuid,
  p_name text,
  p_role public."UserRole",
  p_business_name text default null,
  p_category text default null,
  p_city text default null,
  p_phone text default null,
  p_email text default null,
  p_joined_at timestamptz default now(),
  p_product_count integer default null
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing public.users%rowtype;
  final_role public."UserRole";
  v_email text := lower(coalesce(nullif(btrim(p_email), ''), ''));
begin
  if p_id is null or p_role is null then
    return;
  end if;

  select * into existing from public.users where id = p_id;

  if existing.id is null then
    if v_email <> '' and exists (
      select 1 from public.users u where lower(u.email) = v_email and u.id <> p_id
    ) then
      raise warning 'NaviBiz sync: email % sudah dipakai user lain, user % dilewati.', v_email, p_id;
      return;
    end if;

    insert into public.users
      (id, name, role, business_name, category, city, phone, email, status,
       joined_at, product_count, created_at, updated_at)
    values
      (p_id,
       coalesce(nullif(btrim(p_name), ''), 'Pengguna NaviBiz'),
       p_role,
       coalesce(nullif(btrim(p_business_name), ''), '-'),
       coalesce(nullif(btrim(p_category), ''), '-'),
       coalesce(nullif(btrim(p_city), ''), '-'),
       coalesce(nullif(btrim(p_phone), ''), '-'),
       coalesce(nullif(v_email, ''), p_id::text || '@navibiz.local'),
       'pending'::public."UserStatus",
       coalesce(p_joined_at, now()),
       coalesce(p_product_count, 0),
       now(),
       now());
  else
    final_role := case
      when p_role = 'pemilik_umkm'::public."UserRole" then p_role
      when existing.role = 'pemilik_umkm'::public."UserRole" then existing.role
      else p_role
    end;

    update public.users as u
    set name = coalesce(nullif(btrim(p_name), ''), u.name),
        role = final_role,
        business_name = coalesce(nullif(btrim(p_business_name), ''), u.business_name),
        category = coalesce(nullif(btrim(p_category), ''), u.category),
        city = coalesce(nullif(btrim(p_city), ''), u.city),
        phone = coalesce(nullif(btrim(p_phone), ''), u.phone),
        email = coalesce(nullif(v_email, ''), u.email),
        product_count = coalesce(p_product_count, u.product_count),
        updated_at = now()
    where u.id = p_id;
  end if;
exception
  when unique_violation then
    raise warning 'NaviBiz sync: unique violation untuk user % (email %), dilewati.', p_id, v_email;
end;
$$;

-- ============================================================
-- 2. Helper hapus bila user sudah tidak ada di 3 sumber
-- ============================================================
create or replace function public.navibiz_delete_user_if_orphan(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  still_exists boolean;
begin
  if p_id is null then
    return;
  end if;

  select exists (select 1 from calon.profiles where id = p_id)
      or exists (select 1 from pemilik.profiles where id = p_id)
      or exists (select 1 from konsumen.users where auth_user_id = p_id)
    into still_exists;

  if not still_exists then
    delete from public.users where id = p_id;
  end if;
exception
  when undefined_table then
    null;
end;
$$;

-- ============================================================
-- 3. Sinkronisasi pemilik (profil + toko + produk)
-- ============================================================
create or replace function public.navibiz_sync_pemilik_user(p_uid uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile pemilik.profiles%rowtype;
  v_store_name text;
  v_category text;
  v_count integer;
  v_role public."UserRole";
begin
  if p_uid is null then
    return;
  end if;

  select * into v_profile from pemilik.profiles where id = p_uid;
  if not found then
    perform public.navibiz_delete_user_if_orphan(p_uid);
    return;
  end if;

  v_role := case v_profile.role
    when 'pemilik_umkm' then 'pemilik_umkm'::public."UserRole"
    when 'calon_pemilik' then 'calon_pemilik_umkm'::public."UserRole"
    when 'konsumen' then 'konsumen'::public."UserRole"
    else null
  end;

  select s.store_name, bc.name
    into v_store_name, v_category
  from pemilik.stores s
  left join pemilik.business_categories bc on bc.id = s.business_category_id
  where s.owner_user_id = p_uid
  limit 1;

  select count(*)
    into v_count
  from pemilik.products pr
  join pemilik.stores s2 on s2.id = pr.store_id
  where s2.owner_user_id = p_uid and pr.is_active = true;

  perform public.navibiz_upsert_user(
    p_uid,
    v_profile.name,
    v_role,
    v_store_name,
    v_category,
    null,
    v_profile.phone,
    v_profile.email,
    v_profile.created_at,
    v_count
  );
end;
$$;

-- ============================================================
-- 4. Trigger functions
-- ============================================================
create or replace function public.tg_sync_calon_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role public."UserRole";
begin
  if tg_op = 'DELETE' then
    perform public.navibiz_delete_user_if_orphan(old.id);
    return old;
  end if;

  v_role := case new.role
    when 'calon_pemilik' then 'calon_pemilik_umkm'::public."UserRole"
    when 'pemilik_umkm' then 'pemilik_umkm'::public."UserRole"
    when 'konsumen' then 'konsumen'::public."UserRole"
    else null
  end;

  perform public.navibiz_upsert_user(
    new.id, new.name, v_role,
    null, null, new.city,
    new.phone, new.email,
    coalesce(new.created_at, now()), null
  );
  return new;
end;
$$;

create or replace function public.tg_sync_pemilik_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform public.navibiz_delete_user_if_orphan(old.id);
    return old;
  end if;
  perform public.navibiz_sync_pemilik_user(new.id);
  return new;
end;
$$;

create or replace function public.tg_sync_pemilik_store()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform public.navibiz_sync_pemilik_user(old.owner_user_id);
    return old;
  end if;
  perform public.navibiz_sync_pemilik_user(new.owner_user_id);
  if tg_op = 'UPDATE' and old.owner_user_id is distinct from new.owner_user_id then
    perform public.navibiz_sync_pemilik_user(old.owner_user_id);
  end if;
  return new;
end;
$$;

create or replace function public.tg_sync_pemilik_product()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
begin
  if tg_op = 'DELETE' then
    select s.owner_user_id into v_owner from pemilik.stores s where s.id = old.store_id;
    if v_owner is not null then perform public.navibiz_sync_pemilik_user(v_owner); end if;
    return old;
  end if;

  select s.owner_user_id into v_owner from pemilik.stores s where s.id = new.store_id;
  if v_owner is not null then perform public.navibiz_sync_pemilik_user(v_owner); end if;

  if tg_op = 'UPDATE' and old.store_id is distinct from new.store_id then
    select s.owner_user_id into v_owner from pemilik.stores s where s.id = old.store_id;
    if v_owner is not null then perform public.navibiz_sync_pemilik_user(v_owner); end if;
  end if;
  return new;
end;
$$;

create or replace function public.tg_sync_konsumen_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role public."UserRole";
begin
  if tg_op = 'DELETE' then
    perform public.navibiz_delete_user_if_orphan(old.auth_user_id);
    return old;
  end if;

  v_role := case new.role
    when 'konsumen' then 'konsumen'::public."UserRole"
    when 'umkm' then 'pemilik_umkm'::public."UserRole"
    else null
  end;

  if new.auth_user_id is not null and v_role is not null then
    perform public.navibiz_upsert_user(
      new.auth_user_id, new.name, v_role,
      null, null, null,
      new.phone, new.email,
      new."createdAt", null
    );
  end if;

  if tg_op = 'UPDATE' and old.auth_user_id is distinct from new.auth_user_id then
    perform public.navibiz_delete_user_if_orphan(old.auth_user_id);
  end if;
  return new;
end;
$$;

-- ============================================================
-- 5. Pasang trigger
-- ============================================================
drop trigger if exists trg_navibiz_sync_calon_profile on calon.profiles;
create trigger trg_navibiz_sync_calon_profile
after insert or update or delete on calon.profiles
for each row execute function public.tg_sync_calon_profile();

drop trigger if exists trg_navibiz_sync_pemilik_profile on pemilik.profiles;
create trigger trg_navibiz_sync_pemilik_profile
after insert or update or delete on pemilik.profiles
for each row execute function public.tg_sync_pemilik_profile();

drop trigger if exists trg_navibiz_sync_pemilik_store on pemilik.stores;
create trigger trg_navibiz_sync_pemilik_store
after insert or update or delete on pemilik.stores
for each row execute function public.tg_sync_pemilik_store();

drop trigger if exists trg_navibiz_sync_pemilik_product on pemilik.products;
create trigger trg_navibiz_sync_pemilik_product
after insert or update or delete on pemilik.products
for each row execute function public.tg_sync_pemilik_product();

drop trigger if exists trg_navibiz_sync_konsumen_user on konsumen.users;
create trigger trg_navibiz_sync_konsumen_user
after insert or update or delete on konsumen.users
for each row execute function public.tg_sync_konsumen_user();

-- ============================================================
-- 6. Backfill data yang sudah ada
-- ============================================================
do $$
declare r record;
begin
  for r in select * from calon.profiles loop
    perform public.navibiz_upsert_user(
      r.id, r.name,
      case r.role
        when 'calon_pemilik' then 'calon_pemilik_umkm'::public."UserRole"
        when 'pemilik_umkm' then 'pemilik_umkm'::public."UserRole"
        when 'konsumen' then 'konsumen'::public."UserRole"
        else null end,
      null, null, r.city, r.phone, r.email, coalesce(r.created_at, now()), null
    );
  end loop;
end $$;

do $$
declare r record;
begin
  for r in select id from pemilik.profiles loop
    perform public.navibiz_sync_pemilik_user(r.id);
  end loop;
end $$;

do $$
declare r record;
begin
  for r in select * from konsumen.users where auth_user_id is not null loop
    perform public.navibiz_upsert_user(
      r.auth_user_id, r.name,
      case r.role
        when 'konsumen' then 'konsumen'::public."UserRole"
        when 'umkm' then 'pemilik_umkm'::public."UserRole"
        else null end,
      null, null, null, r.phone, r.email, r."createdAt", null
    );
  end loop;
end $$;
