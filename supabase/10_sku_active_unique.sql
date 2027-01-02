-- NaviBiz — 10: SKU unik hanya untuk produk aktif milik Pemilik UMKM.
-- Aman dijalankan ulang. Jalankan di Supabase SQL Editor.
-- SKU produk yang sudah dinonaktifkan/dihapus tidak lagi menghalangi pemakaian ulang.

drop index if exists pemilik.products_store_sku_unique;

create unique index if not exists products_store_sku_unique
  on pemilik.products(store_id, sku)
  where sku is not null and is_active = true;

-- Verifikasi:
select schemaname, indexname, indexdef
from pg_indexes
where schemaname = 'pemilik' and indexname = 'products_store_sku_unique';
