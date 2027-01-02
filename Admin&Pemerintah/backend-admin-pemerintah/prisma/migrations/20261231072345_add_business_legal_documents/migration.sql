-- CreateEnum
CREATE TYPE "LegalDocType" AS ENUM ('nib', 'npwp', 'rekening');

-- CreateEnum
CREATE TYPE "LegalDocStatus" AS ENUM ('pending', 'verified', 'rejected');

-- CreateTable
CREATE TABLE "business_legal_documents" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "type" "LegalDocType" NOT NULL,
    "number" TEXT NOT NULL,
    "bank_name" TEXT,
    "holder_name" TEXT,
    "file_name" TEXT,
    "file_path" TEXT,
    "status" "LegalDocStatus" NOT NULL DEFAULT 'pending',
    "note" TEXT,
    "reviewed_by" UUID,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "business_legal_documents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "business_legal_documents_status_idx" ON "business_legal_documents"("status");

-- CreateIndex
CREATE UNIQUE INDEX "business_legal_documents_user_id_type_key" ON "business_legal_documents"("user_id", "type");

-- AddForeignKey
ALTER TABLE "business_legal_documents" ADD CONSTRAINT "business_legal_documents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
