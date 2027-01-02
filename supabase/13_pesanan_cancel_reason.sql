-- NaviBiz — 13: Alasan penolakan/pembatalan pesanan oleh Pemilik UMKM.
alter table konsumen.pesanan
  add column if not exists "cancelReason" text;
