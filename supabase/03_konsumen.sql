-- NaviBiz — 03: schema konsumen (Konsumen).
-- Sumber: Konsumen/backend/supabase/migrations/20261231093551_init_navibiz.sql
-- Perubahan: search_path -> konsumen, index chat_messages -> konsumen, tambah kolom auth_user_id.
-- Jalankan setelah 00_schemas.sql dan 01_pemilik.sql. Set DB_SYNCHRONIZE=false di backend konsumen.
-- Catatan: tabel milik konsumen tidak diekspos ke anon; akses hanya lewat backend.

-- NaviBiz — baseline migration Supabase (PostgreSQL)
-- Dibuat dari skema live Supabase project NaviBiz di schema public:
--   27 tabel, 4 sequence, 1 index non-PK, RLS aktif tanpa policy.
--
-- Cara pakai (project Supabase baru):
--   1. Buka Supabase Dashboard -> SQL Editor -> New query.
--   2. Salin seluruh isi file ini, lalu klik Run.
--   3. Di backend/.env set DB_SYNCHRONIZE=false.
--   4. Jalankan backend; SeedService mengisi data demo (termasuk akun admin@navibiz.id / password123).
--
-- File ini idempoten untuk skema yang sama: aman dijalankan ulang.
-- Tidak berisi data pengguna; data awal diisi SeedService.

BEGIN;

SET LOCAL search_path TO konsumen;

-- ============================================================
-- SEQUENCE
-- ============================================================

CREATE SEQUENCE IF NOT EXISTS "forum_comments_id_seq" AS integer INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS "forum_posts_id_seq" AS integer INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS "owner_transactions_id_seq" AS integer INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS "stores_id_seq" AS integer INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1 NO CYCLE;

-- ============================================================
-- TABEL
-- ============================================================

-- users
CREATE TABLE IF NOT EXISTS "users" (
  "id" text NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "phone" text NOT NULL,
  "passwordHash" text NOT NULL,
  "location" text NOT NULL DEFAULT 'Lokasi belum diatur'::text,
  "avatarUrl" text,
  "role" text NOT NULL DEFAULT 'konsumen'::text,
  "rewardPoints" integer NOT NULL DEFAULT 0,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY (id),
  CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE (email),
  CONSTRAINT "UQ_a000cca60bcf04454e727699490" UNIQUE (phone)
);

-- Penghubung ke Supabase Auth (diisi saat migrasi akun konsumen ke Supabase Auth).
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS auth_user_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS users_auth_user_id_key ON "users"(auth_user_id) WHERE auth_user_id IS NOT NULL;

-- user_settings
CREATE TABLE IF NOT EXISTS "user_settings" (
  "userId" text NOT NULL,
  "pushOrderUpdates" boolean NOT NULL DEFAULT true,
  "darkMode" boolean NOT NULL DEFAULT false,
  "language" text NOT NULL DEFAULT 'id'::text,
  CONSTRAINT "PK_986a2b6d3c05eb4091bb8066f78" PRIMARY KEY ("userId")
);

-- categories
CREATE TABLE IF NOT EXISTS "categories" (
  "id" text NOT NULL,
  "name" text NOT NULL,
  "icon" text NOT NULL,
  "tone" text NOT NULL,
  "sortOrder" integer NOT NULL DEFAULT 0,
  CONSTRAINT "PK_24dbc6126a28ff948da33e97d3b" PRIMARY KEY (id)
);

-- toko
CREATE TABLE IF NOT EXISTS "toko" (
  "id" text NOT NULL,
  "name" text NOT NULL,
  "category" text NOT NULL,
  "rating" double precision NOT NULL,
  "reviewCount" integer NOT NULL,
  "distanceKm" double precision NOT NULL,
  "area" text NOT NULL,
  "address" text NOT NULL,
  "openNow" boolean NOT NULL,
  "hours" text NOT NULL,
  "phone" text NOT NULL,
  "priceRange" text NOT NULL,
  "tags" text NOT NULL,
  "description" text NOT NULL,
  "imageIcon" text NOT NULL,
  "accent" text NOT NULL,
  "ownerUserId" text,
  CONSTRAINT "PK_929bc173691a1ea87b4d1b156f1" PRIMARY KEY (id)
);

-- produk
CREATE TABLE IF NOT EXISTS "produk" (
  "id" text NOT NULL,
  "umkmId" text NOT NULL,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "price" integer NOT NULL,
  "rating" double precision NOT NULL,
  "reviewCount" integer NOT NULL,
  "imageIcon" text NOT NULL,
  "accent" text NOT NULL,
  "featured" boolean NOT NULL DEFAULT true,
  "optionGroups" text NOT NULL,
  "storeId" text,
  "stock" integer NOT NULL DEFAULT 50,
  "cost" double precision,
  "sku" text,
  "categoryName" text,
  "imagePath" text,
  "isActive" boolean NOT NULL DEFAULT true,
  CONSTRAINT "PK_916a827d36454593a1328f3630a" PRIMARY KEY (id)
);

-- ulasan
CREATE TABLE IF NOT EXISTS "ulasan" (
  "id" text NOT NULL,
  "umkmId" text NOT NULL,
  "pesananId" text,
  "userId" text,
  "authorName" text NOT NULL,
  "authorColor" text NOT NULL,
  "rating" integer NOT NULL,
  "timeAgo" text NOT NULL,
  "body" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_80ab25d887d66d088dcffb34478" PRIMARY KEY (id)
);

-- favorites
CREATE TABLE IF NOT EXISTS "favorites" (
  "id" text NOT NULL,
  "userId" text NOT NULL,
  "umkmId" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_890818d27523748dd36a4d1bdc8" PRIMARY KEY (id),
  CONSTRAINT "UQ_6c11e09de8d0c0341f14d07aee9" UNIQUE ("userId", "umkmId")
);

-- addresses
CREATE TABLE IF NOT EXISTS "addresses" (
  "id" text NOT NULL,
  "userId" text NOT NULL,
  "label" text NOT NULL,
  "recipient" text NOT NULL,
  "phone" text NOT NULL,
  "street" text NOT NULL,
  "city" text NOT NULL,
  "province" text NOT NULL,
  "postalCode" text NOT NULL,
  "isPrimary" boolean NOT NULL DEFAULT false,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_745d8f43d3af10ab8247465e450" PRIMARY KEY (id)
);

-- payment_methods
CREATE TABLE IF NOT EXISTS "payment_methods" (
  "id" text NOT NULL,
  "label" text NOT NULL,
  "description" text NOT NULL,
  "icon" text NOT NULL,
  "sortOrder" integer NOT NULL DEFAULT 0,
  CONSTRAINT "PK_34f9b8c6dfb4ac3559f7e2820d1" PRIMARY KEY (id)
);

-- delivery_methods
CREATE TABLE IF NOT EXISTS "delivery_methods" (
  "id" text NOT NULL,
  "label" text NOT NULL,
  "description" text NOT NULL,
  "icon" text NOT NULL,
  "fee" integer NOT NULL DEFAULT 0,
  "sortOrder" integer NOT NULL DEFAULT 0,
  CONSTRAINT "PK_760e4da6c00c0555428cb4d0617" PRIMARY KEY (id)
);

-- pesanan
CREATE TABLE IF NOT EXISTS "pesanan" (
  "id" text NOT NULL,
  "userId" text,
  "code" text NOT NULL,
  "invoiceNo" text,
  "status" text NOT NULL,
  "statusLabel" text NOT NULL,
  "subtotal" integer NOT NULL,
  "shipping" integer NOT NULL,
  "discount" integer NOT NULL,
  "total" integer NOT NULL,
  "paymentMethod" text NOT NULL,
  "deliveryMethod" text NOT NULL,
  "address" text,
  "createdAt" timestamp with time zone NOT NULL,
  "etaText" text,
  "timeline" text NOT NULL,
  "courier" text,
  "confirmedAt" timestamp with time zone,
  "source" text NOT NULL DEFAULT 'aplikasi'::text,
  "paymentStatus" text NOT NULL DEFAULT 'berhasil'::text,
  "reviewed" boolean NOT NULL DEFAULT false,
  "customerName" text,
  "customerPhone" text,
  "notes" text,
  CONSTRAINT "PK_d6d058c87e92c0da29ff5519296" PRIMARY KEY (id)
);

-- detail_pesanan
CREATE TABLE IF NOT EXISTS "detail_pesanan" (
  "id" text NOT NULL,
  "pesananId" text NOT NULL,
  "productId" text NOT NULL,
  "umkmId" text NOT NULL,
  "name" text NOT NULL,
  "umkmName" text NOT NULL,
  "umkmPhone" text,
  "quantity" integer NOT NULL,
  "unitPrice" integer NOT NULL,
  "selectedOptions" text NOT NULL,
  "notes" text,
  "imageIcon" text NOT NULL,
  CONSTRAINT "PK_945024ec5f77373afe50b92141a" PRIMARY KEY (id)
);

-- pembayaran
CREATE TABLE IF NOT EXISTS "pembayaran" (
  "id" text NOT NULL,
  "pesananId" text,
  "metode" text NOT NULL,
  "status" text NOT NULL,
  "jumlah" integer NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  "paidAt" timestamp with time zone,
  CONSTRAINT "PK_95db0e6865638afc787f5eff480" PRIMARY KEY (id)
);

-- pengiriman
CREATE TABLE IF NOT EXISTS "pengiriman" (
  "id" text NOT NULL,
  "pesananId" text NOT NULL,
  "alamatTujuan" text NOT NULL,
  "status" text NOT NULL,
  "estimasiTiba" timestamp with time zone,
  "kurir" text,
  "catatan" text,
  "createdAt" timestamp with time zone NOT NULL,
  "updatedAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_1c3150b31f1bee75d917c79fe23" PRIMARY KEY (id)
);

-- laporan_masalah
CREATE TABLE IF NOT EXISTS "laporan_masalah" (
  "id" text NOT NULL,
  "pesananId" text NOT NULL,
  "userId" text NOT NULL,
  "umkmId" text NOT NULL,
  "uraian" text NOT NULL,
  "status" text NOT NULL,
  "solusi" text,
  "createdAt" timestamp with time zone NOT NULL,
  "processedAt" timestamp with time zone,
  CONSTRAINT "PK_ae2beefb3fea0b02852eb49f337" PRIMARY KEY (id)
);

-- keranjang
CREATE TABLE IF NOT EXISTS "keranjang" (
  "id" text NOT NULL,
  "userId" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  "updatedAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_2ef2be50ef28486f1929741e8a3" PRIMARY KEY (id),
  CONSTRAINT "UQ_5a814edc9c42cddd8e8779a0116" UNIQUE ("userId")
);

-- item_keranjang
CREATE TABLE IF NOT EXISTS "item_keranjang" (
  "id" text NOT NULL,
  "keranjangId" text NOT NULL,
  "productId" text NOT NULL,
  "umkmId" text NOT NULL,
  "umkmName" text NOT NULL,
  "name" text NOT NULL,
  "basePrice" integer NOT NULL,
  "quantity" integer NOT NULL,
  "selectedOptions" text NOT NULL,
  "notes" text,
  "imageIcon" text NOT NULL,
  "accent" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_d580da1befdc35fab4afc938e7d" PRIMARY KEY (id)
);

-- notifikasi
CREATE TABLE IF NOT EXISTS "notifikasi" (
  "id" text NOT NULL,
  "userId" text NOT NULL,
  "kategori" text NOT NULL,
  "judul" text NOT NULL,
  "isi" text NOT NULL,
  "dibaca" boolean NOT NULL DEFAULT false,
  "aksiLabel" text,
  "aksiHref" text,
  "ikon" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_6360ae6fe339a3ecbae422325f4" PRIMARY KEY (id)
);

-- informasi_pembinaan
CREATE TABLE IF NOT EXISTS "informasi_pembinaan" (
  "id" text NOT NULL,
  "judul" text NOT NULL,
  "jenis" text NOT NULL,
  "isi" text NOT NULL,
  "tanggal" text,
  "status" text NOT NULL DEFAULT 'draft'::text,
  "dibuatOleh" text,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_28391551e6fca9a0f7498ca3b23" PRIMARY KEY (id)
);

-- akses_pembinaan
CREATE TABLE IF NOT EXISTS "akses_pembinaan" (
  "id" text NOT NULL,
  "informasiId" text NOT NULL,
  "userId" text NOT NULL,
  "umkmId" text,
  "waktuAkses" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_4ece7adb3616bc3f928acd7703d" PRIMARY KEY (id)
);

-- business_categories
CREATE TABLE IF NOT EXISTS "business_categories" (
  "id" integer NOT NULL,
  "name" text NOT NULL,
  CONSTRAINT "PK_d10a707dfd0ca189233999204e5" PRIMARY KEY (id)
);

-- stores
CREATE TABLE IF NOT EXISTS "stores" (
  "id" integer NOT NULL DEFAULT nextval('stores_id_seq'::regclass),
  "ownerUserId" text NOT NULL,
  "umkmId" text,
  "storeName" text NOT NULL,
  "address" text NOT NULL,
  "whatsappNumber" text NOT NULL,
  "businessCategoryId" integer NOT NULL,
  "businessCategoryOther" text NOT NULL DEFAULT ''::text,
  "setupStep" integer NOT NULL DEFAULT 1,
  "setupStatus" text NOT NULL DEFAULT 'draft'::text,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_7aa6e7d71fa7acdd7ca43d7c9cb" PRIMARY KEY (id)
);
ALTER SEQUENCE "stores_id_seq" OWNED BY "stores"."id";

-- owner_transactions
CREATE TABLE IF NOT EXISTS "owner_transactions" (
  "id" integer NOT NULL DEFAULT nextval('owner_transactions_id_seq'::regclass),
  "storeId" integer NOT NULL,
  "type" text NOT NULL,
  "amount" double precision NOT NULL,
  "category" text NOT NULL,
  "description" text,
  "transactionDate" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_b52dcf6f0f4dd88ff7e1da57014" PRIMARY KEY (id)
);
ALTER SEQUENCE "owner_transactions_id_seq" OWNED BY "owner_transactions"."id";

-- forum_posts
CREATE TABLE IF NOT EXISTS "forum_posts" (
  "id" integer NOT NULL DEFAULT nextval('forum_posts_id_seq'::regclass),
  "author" text NOT NULL,
  "title" text NOT NULL DEFAULT ''::text,
  "body" text NOT NULL,
  "category" text NOT NULL DEFAULT 'Umum'::text,
  "tags" text NOT NULL DEFAULT ''::text,
  "image" text,
  "likes" integer NOT NULL DEFAULT 0,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_3e9c301114a0fd42c998681b04e" PRIMARY KEY (id)
);
ALTER SEQUENCE "forum_posts_id_seq" OWNED BY "forum_posts"."id";

-- forum_comments
CREATE TABLE IF NOT EXISTS "forum_comments" (
  "id" integer NOT NULL DEFAULT nextval('forum_comments_id_seq'::regclass),
  "forumId" integer NOT NULL,
  "author" text NOT NULL,
  "text" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_1c860feac1713d199c00ce1e9d1" PRIMARY KEY (id)
);
ALTER SEQUENCE "forum_comments_id_seq" OWNED BY "forum_comments"."id";

-- chat_conversations
CREATE TABLE IF NOT EXISTS "chat_conversations" (
  "id" text NOT NULL,
  "umkmId" text NOT NULL,
  "buyerUserId" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  "updatedAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_ff117d9f57807c4f2e3034a39f3" PRIMARY KEY (id),
  CONSTRAINT "UQ_2708fe1238dc2bc06fa3a2500a6" UNIQUE ("umkmId", "buyerUserId")
);

-- chat_messages
CREATE TABLE IF NOT EXISTS "chat_messages" (
  "id" text NOT NULL,
  "conversationId" text NOT NULL,
  "senderUserId" text NOT NULL,
  "text" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL,
  CONSTRAINT "PK_40c55ee0e571e268b0d3cd37d10" PRIMARY KEY (id)
);

-- ============================================================
-- INDEX NON-PK
-- ============================================================

CREATE INDEX IF NOT EXISTS "IDX_45745953065384cc9c4264c2a3" ON konsumen.chat_messages USING btree ("conversationId");

-- ============================================================
-- ROW LEVEL SECURITY (tanpa policy; akses hanya lewat backend / service role)
-- ============================================================

ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "user_settings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "toko" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "produk" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ulasan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "favorites" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "addresses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "payment_methods" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "delivery_methods" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "pesanan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "detail_pesanan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "pembayaran" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "pengiriman" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "laporan_masalah" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "keranjang" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "item_keranjang" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "notifikasi" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "informasi_pembinaan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "akses_pembinaan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "business_categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "stores" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "owner_transactions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "forum_posts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "forum_comments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "chat_conversations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "chat_messages" ENABLE ROW LEVEL SECURITY;

COMMIT;
