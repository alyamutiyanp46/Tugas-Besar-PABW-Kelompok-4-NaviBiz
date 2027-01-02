-- NaviBiz — 12: Jembatan katalog & stok Pemilik UMKM ke backend Konsumen.
--
-- Sumber data toko/produk milik Pemilik tetap di schema `pemilik`.
-- Trigger di bawah mencerminkan toko dan produk aktif ke schema `konsumen`
-- (tabel stores, toko, produk) agar Konsumen dapat menemukan dan memesan
-- produk tersebut. Perubahan stok dari pesanan Konsumen dikembalikan ke
-- pemilik.products supaya halaman Stok Pemilik ikut berubah.

-- Pastikan akun Supabase milik Pemilik UMKM punya baris di konsumen.users
-- dengan role 'umkm' agar token Supabase-nya lolos AuthGuard + RolesGuard
-- backend Konsumen. Mengembalikan id user lokal (konsumen.users.id).
create or replace function konsumen.ensure_user_from_pemilik(
  p_auth_user uuid
) returns text
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_id text;
  v_email text;
  v_phone text;
  v_name text;
  v_existing_id text;
  v_existing_auth uuid;
begin
  select id into v_id
  from konsumen.users
  where auth_user_id = p_auth_user
  limit 1;
  if v_id is not null then
    return v_id;
  end if;

  select name, email, phone into v_name, v_email, v_phone
  from pemilik.profiles
  where id = p_auth_user;
  if v_email is null then
    select email into v_email from auth.users where id = p_auth_user;
  end if;

  v_email := coalesce(nullif(lower(btrim(v_email)), ''), p_auth_user::text || '@pemilik.navibiz.local');
  v_name := coalesce(nullif(btrim(v_name), ''), split_part(v_email, '@', 1));
  v_phone := coalesce(nullif(btrim(v_phone), ''), '+62' || right(replace(p_auth_user::text, '-', ''), 10));

  select id, auth_user_id into v_existing_id, v_existing_auth
  from konsumen.users
  where lower(email) = v_email
  limit 1;
  if v_existing_id is not null then
    if v_existing_auth is null or v_existing_auth = p_auth_user then
      update konsumen.users
      set auth_user_id = p_auth_user,
          role = 'umkm'
      where id = v_existing_id;
      return v_existing_id;
    end if;
    -- Email sudah terikat ke akun auth lain: buat email teknis unik.
    v_email := split_part(v_email, '@', 1) || '+pemilik-'
      || left(replace(p_auth_user::text, '-', ''), 8) || '@' || split_part(v_email, '@', 2);
  end if;

  if exists(select 1 from konsumen.users where phone = v_phone) then
    v_phone := '+62' || lpad((abs(hashtext(p_auth_user::text))::bigint % 1000000000000)::text, 12, '0');
  end if;

  v_id := 'usr_pemilik_' || replace(p_auth_user::text, '-', '');
  insert into konsumen.users (
    id, name, email, phone, "passwordHash", auth_user_id, role, "createdAt"
  ) values (
    v_id, v_name, v_email, v_phone, '!supabase-auth', p_auth_user, 'umkm', now()
  )
  on conflict (id) do update
    set auth_user_id = excluded.auth_user_id,
        role = 'umkm';
  return v_id;
end;
$$;

create or replace function konsumen.sync_from_pemilik_store(
  p_auth_owner uuid,
  p_name text,
  p_address text,
  p_whatsapp text,
  p_category_name text,
  p_category_other text,
  p_setup_step integer,
  p_setup_status text
) returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_owner text;
  v_store_id integer;
  v_category_id integer;
  v_category_name text;
  v_umkm_id text;
begin
  v_owner := konsumen.ensure_user_from_pemilik(p_auth_owner);

  select id, name into v_category_id, v_category_name
  from konsumen.business_categories
  where lower(name) = lower(coalesce(p_category_name, ''))
  order by id
  limit 1;
  if v_category_id is null then
    select id, name into v_category_id, v_category_name
    from konsumen.business_categories
    order by id
    limit 1;
  end if;
  if v_category_id is null then
    insert into konsumen.business_categories (id, name)
    values (1, 'Lainnya')
    on conflict (id) do nothing;
    select id, name into v_category_id, v_category_name
    from konsumen.business_categories
    order by id
    limit 1;
  end if;

  select id, "umkmId" into v_store_id, v_umkm_id
  from konsumen.stores
  where "ownerUserId" = v_owner
  order by id
  limit 1;

  if v_store_id is null then
    v_umkm_id := 'umkm_pemilik_' || replace(p_auth_owner::text, '-', '');
    insert into konsumen.stores (
      "ownerUserId", "umkmId", "storeName", address, "whatsappNumber",
      "businessCategoryId", "businessCategoryOther", "setupStep",
      "setupStatus", "createdAt"
    ) values (
      v_owner, v_umkm_id, coalesce(p_name, ''), coalesce(p_address, ''),
      coalesce(p_whatsapp, ''), v_category_id, coalesce(p_category_other, ''),
      coalesce(p_setup_step, 1), coalesce(p_setup_status, 'done'), now()
    )
    returning id into v_store_id;
  else
    if v_umkm_id is null then
      v_umkm_id := 'umkm_pemilik_' || replace(p_auth_owner::text, '-', '');
    end if;
    update konsumen.stores
    set "umkmId" = v_umkm_id,
        "storeName" = coalesce(p_name, ''),
        address = coalesce(p_address, ''),
        "whatsappNumber" = coalesce(p_whatsapp, ''),
        "businessCategoryId" = v_category_id,
        "businessCategoryOther" = coalesce(p_category_other, ''),
        "setupStep" = coalesce(p_setup_step, 1),
        "setupStatus" = coalesce(p_setup_status, 'done')
    where id = v_store_id;
  end if;

  insert into konsumen.toko (
    id, name, category, rating, "reviewCount", "distanceKm", area, address,
    "openNow", hours, phone, "priceRange", tags, description, "imageIcon",
    accent, "ownerUserId"
  ) values (
    v_umkm_id, coalesce(p_name, ''), coalesce(v_category_name, 'Lainnya'),
    0, 0, 0, coalesce(p_address, ''), coalesce(p_address, ''), true,
    '08:00 - 22:00', coalesce(p_whatsapp, ''), '-', '[]',
    'Toko ' || coalesce(p_name, ''), 'storefront', '#2563eb', v_owner
  )
  on conflict (id) do update set
    name = excluded.name,
    category = excluded.category,
    area = excluded.area,
    address = excluded.address,
    phone = excluded.phone,
    "ownerUserId" = excluded."ownerUserId";
end;
$$;

create or replace function konsumen.sync_product_from_pemilik(
  p_product_id uuid,
  p_store_id uuid,
  p_name text,
  p_description text,
  p_icon text,
  p_category_name text,
  p_price numeric,
  p_cost numeric,
  p_stock integer,
  p_sku text,
  p_image_path text,
  p_is_active boolean
) returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_auth_owner uuid;
  v_owner text;
  v_umkm_id text;
  v_store_id integer;
  v_exists boolean;
begin
  if current_setting('navibiz.skip_product_sync', true) = 'on' then
    return;
  end if;

  select owner_user_id into v_auth_owner
  from pemilik.stores
  where id = p_store_id;
  if v_auth_owner is null then
    return;
  end if;

  v_owner := konsumen.ensure_user_from_pemilik(v_auth_owner);

  select id, "umkmId" into v_store_id, v_umkm_id
  from konsumen.stores
  where "ownerUserId" = v_owner
  order by id
  limit 1;
  if v_store_id is null then
    return;
  end if;
  if v_umkm_id is null then
    v_umkm_id := 'umkm_pemilik_' || replace(v_auth_owner::text, '-', '');
    update konsumen.stores set "umkmId" = v_umkm_id where id = v_store_id;
  end if;

  select exists(select 1 from konsumen.produk where id = p_product_id::text) into v_exists;
  if v_exists then
    -- Jangan menimpa stok yang baru diubah dari sisi Konsumen saat trigger
    -- balik sedang berjalan.
    update konsumen.produk
    set "umkmId" = v_umkm_id,
        name = coalesce(p_name, ''),
        description = coalesce(p_description, ''),
        price = coalesce(p_price, 0)::integer,
        "imageIcon" = coalesce(p_icon, '📦'),
        "storeId" = v_store_id::text,
        stock = coalesce(p_stock, 0),
        cost = p_cost::double precision,
        sku = p_sku,
        "categoryName" = p_category_name,
        "imagePath" = p_image_path,
        "isActive" = coalesce(p_is_active, true)
    where id = p_product_id::text;
  else
    insert into konsumen.produk (
      id, "umkmId", name, description, price, rating, "reviewCount",
      "imageIcon", accent, featured, "optionGroups", "storeId", stock, cost,
      sku, "categoryName", "imagePath", "isActive"
    ) values (
      p_product_id::text, v_umkm_id, coalesce(p_name, ''),
      coalesce(p_description, ''), coalesce(p_price, 0)::integer, 0, 0,
      coalesce(p_icon, '📦'), '#2563eb', false, '[]', v_store_id::text,
      coalesce(p_stock, 0), p_cost::double precision, p_sku, p_category_name,
      p_image_path, coalesce(p_is_active, true)
    );
  end if;
end;
$$;

-- Trigger arah Pemilik -> Konsumen.
create or replace function pemilik.sync_store_to_konsumen()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_category_name text;
begin
  select name into v_category_name
  from pemilik.business_categories
  where id = new.business_category_id;

  perform konsumen.sync_from_pemilik_store(
    new.owner_user_id,
    new.store_name,
    new.address,
    new.whatsapp_number,
    v_category_name,
    new.business_category_other,
    new.setup_step::integer,
    new.setup_status
  );
  return new;
end;
$$;

create or replace function pemilik.sync_product_to_konsumen()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if current_setting('navibiz.skip_product_sync', true) = 'on' then
    return new;
  end if;
  if tg_op = 'DELETE' then
    delete from konsumen.produk where id = old.id::text;
    return old;
  end if;

  perform konsumen.sync_product_from_pemilik(
    new.id,
    new.store_id,
    new.product_name,
    new.description,
    new.icon,
    new.category_name,
    new.price,
    new.cost,
    new.stock,
    new.sku,
    new.image_path,
    new.is_active
  );
  return new;
end;
$$;

-- Trigger balik stok Konsumen -> Pemilik (mis. stok berkurang saat konfirmasi
-- pesanan, atau bertambah saat pesanan dibatalkan).
create or replace function konsumen.sync_stock_to_pemilik()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if new.stock is distinct from old.stock then
    perform set_config('navibiz.skip_product_sync', 'on', true);
    update pemilik.products
    set stock = new.stock,
        updated_at = now()
    where id::text = new.id;
    perform set_config('navibiz.skip_product_sync', '', true);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_pemilik_stores_sync_konsumen on pemilik.stores;
create trigger trg_pemilik_stores_sync_konsumen
after insert or update on pemilik.stores
for each row execute function pemilik.sync_store_to_konsumen();

drop trigger if exists trg_pemilik_products_sync_konsumen on pemilik.products;
create trigger trg_pemilik_products_sync_konsumen
after insert or update or delete on pemilik.products
for each row execute function pemilik.sync_product_to_konsumen();

drop trigger if exists trg_konsumen_produk_sync_stock on konsumen.produk;
create trigger trg_konsumen_produk_sync_stock
after update of stock on konsumen.produk
for each row
when (new.stock is distinct from old.stock)
execute function konsumen.sync_stock_to_pemilik();

-- Backfill data yang sudah ada.
do $$
declare
  s record;
  p record;
  v_category_name text;
begin
  for s in select * from pemilik.stores loop
    select name into v_category_name
    from pemilik.business_categories
    where id = s.business_category_id;

    perform konsumen.sync_from_pemilik_store(
      s.owner_user_id,
      s.store_name,
      s.address,
      s.whatsapp_number,
      v_category_name,
      s.business_category_other,
      s.setup_step::integer,
      s.setup_status
    );
  end loop;

  for p in select * from pemilik.products loop
    perform konsumen.sync_product_from_pemilik(
      p.id,
      p.store_id,
      p.product_name,
      p.description,
      p.icon,
      p.category_name,
      p.price,
      p.cost,
      p.stock,
      p.sku,
      p.image_path,
      p.is_active
    );
  end loop;
end;
$$;
