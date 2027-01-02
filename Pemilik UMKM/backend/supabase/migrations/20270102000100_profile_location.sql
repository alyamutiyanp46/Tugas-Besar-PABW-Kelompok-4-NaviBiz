-- Registration location fields for NaviBiz profiles.
alter table public.profiles
  add column if not exists kabupaten_kota text,
  add column if not exists kecamatan text;

alter table pemilik.profiles
  add column if not exists kabupaten_kota text,
  add column if not exists kecamatan text;
