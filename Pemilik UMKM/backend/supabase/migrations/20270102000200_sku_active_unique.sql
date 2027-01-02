-- SKU hanya unik di antara produk aktif dalam satu toko.
drop index if exists pemilik.products_store_sku_unique;

create unique index if not exists products_store_sku_unique
  on pemilik.products(store_id, sku)
  where sku is not null and is_active = true;
