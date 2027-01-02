-- NaviBiz — 06: bucket Storage bersama untuk semua role.
-- Bucket bersifat global di project Supabase (tidak per schema).
-- Policy upload/download detail ada di 01_pemilik.sql (product-images) dan
-- migration forum calon. Backend memakai service role untuk upload.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('announcements', 'announcements', true, 2097152,
   array['image/jpeg','image/png','image/webp','image/gif']),
  ('legal-proofs', 'legal-proofs', false, null, null),
  ('forum-media', 'forum-media', true, 2097152,
   array['image/jpeg','image/png','image/webp','image/gif']),
  ('product-images', 'product-images', true, 2097152,
   array['image/jpeg','image/png','image/webp','image/gif']),
  ('forum-images', 'forum-images', true, 2097152,
   array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Pastikan service_role bisa mengelola object Storage.
-- (Pada project Supabase standar service_role sudah punya akses penuh ke storage.)
