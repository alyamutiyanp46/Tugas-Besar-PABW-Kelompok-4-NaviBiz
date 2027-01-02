-- Registration location fields for existing NaviBiz profiles.
alter table public.profiles add column if not exists kabupaten_kota text;
alter table public.profiles add column if not exists kecamatan text;