-- CreateEnum
CREATE TYPE "AdminAuditLogCategory" AS ENUM ('USER_MANAGEMENT', 'DELEGATE_MANAGEMENT', 'DOCUMENT_MANAGEMENT', 'RESOURCE_MANAGEMENT', 'ADMIN_USER_MANAGEMENT');

-- CreateTable
CREATE TABLE "admin_audit_logs" (
    "id" UUID NOT NULL,
    "adminId" UUID NOT NULL,
    "activity" TEXT NOT NULL,
    "category" "AdminAuditLogCategory" NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "admin_audit_logs_adminId_idx" ON "admin_audit_logs"("adminId");

-- CreateIndex
CREATE INDEX "admin_audit_logs_category_idx" ON "admin_audit_logs"("category");

-- AddForeignKey
ALTER TABLE "admin_audit_logs" ADD CONSTRAINT "admin_audit_logs_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "admin_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
