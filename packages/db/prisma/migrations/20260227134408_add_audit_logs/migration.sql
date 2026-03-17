-- CreateEnum
CREATE TYPE "AuditLogCategory" AS ENUM ('AUTH', 'FINANCIAL_ACCOUNT', 'ALERT', 'DELEGATE_ACCESS', 'ACCOUNT', 'LEGAL');

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "activity" TEXT NOT NULL,
    "category" "AuditLogCategory" NOT NULL,
    "actorUserId" UUID NOT NULL,
    "targetUserId" UUID,
    "metadata" JSONB,
    "ipAddress" TEXT,
    "location" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "audit_logs_actorUserId_idx" ON "audit_logs"("actorUserId");

-- CreateIndex
CREATE INDEX "audit_logs_targetUserId_idx" ON "audit_logs"("targetUserId");

-- CreateIndex
CREATE INDEX "audit_logs_category_idx" ON "audit_logs"("category");

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_targetUserId_fkey" FOREIGN KEY ("targetUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
