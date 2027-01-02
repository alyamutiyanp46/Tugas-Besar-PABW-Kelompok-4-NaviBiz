-- CreateEnum
CREATE TYPE "ReportRole" AS ENUM ('pemilik_umkm', 'calon_pemilik_umkm', 'konsumen');

-- CreateEnum
CREATE TYPE "ReportCategory" AS ENUM ('bug', 'complaint', 'suggestion', 'other');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('new', 'in_review', 'resolved', 'rejected');

-- CreateTable
CREATE TABLE "user_reports" (
    "id" UUID NOT NULL,
    "reporter_role" "ReportRole" NOT NULL,
    "reporter_name" TEXT NOT NULL,
    "reporter_email" TEXT NOT NULL,
    "reporter_phone" TEXT,
    "category" "ReportCategory" NOT NULL DEFAULT 'other',
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "page_url" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'new',
    "admin_note" TEXT,
    "handled_by" UUID,
    "handled_at" TIMESTAMP(3),
    "email_status" TEXT NOT NULL DEFAULT 'pending',
    "email_error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_reports_status_idx" ON "user_reports"("status");

-- CreateIndex
CREATE INDEX "user_reports_reporter_role_idx" ON "user_reports"("reporter_role");

-- CreateIndex
CREATE INDEX "user_reports_created_at_idx" ON "user_reports"("created_at");

-- RLS: aktifkan tanpa policy publik. Hanya backend (service role/Prisma) yang mengakses.
ALTER TABLE "user_reports" ENABLE ROW LEVEL SECURITY;
