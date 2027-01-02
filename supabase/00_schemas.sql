-- NaviBiz — 00: schema untuk setiap area role.
-- Jalankan sekali di Supabase SQL Editor SEBELUM file lain.
-- public   : Admin & Pemerintah (Prisma) + public.users gabungan
-- calon    : Calon Pemilik UMKM
-- pemilik  : Pemilik UMKM
-- konsumen : Konsumen (tidak perlu diekspos ke PostgREST)

create schema if not exists private;
create schema if not exists calon;
create schema if not exists pemilik;
create schema if not exists konsumen;

create extension if not exists "pgcrypto";

grant usage on schema calon to service_role;
grant usage on schema pemilik to service_role;
grant usage on schema konsumen to service_role;
