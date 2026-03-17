-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('PRIVACY_POLICY', 'TERMS_AND_CONDITIONS');

-- CreateTable
CREATE TABLE "document_versions" (
    "id" UUID NOT NULL,
    "documentType" "DocumentType" NOT NULL,
    "version" INTEGER NOT NULL,
    "effectiveDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "document_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "document_versions_documentType_idx" ON "document_versions"("documentType");

-- CreateIndex
CREATE INDEX "document_versions_documentType_version_idx" ON "document_versions"("documentType", "version");

-- CreateIndex
CREATE UNIQUE INDEX "document_versions_documentType_version_key" ON "document_versions"("documentType", "version");
