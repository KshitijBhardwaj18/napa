/*
  Warnings:

  - You are about to drop the `transaction_alerts` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "AlertType" AS ENUM ('TRANSACTION', 'ACCOUNT');

-- DropForeignKey
ALTER TABLE "transaction_alerts" DROP CONSTRAINT "transaction_alerts_transactionId_fkey";

-- DropForeignKey
ALTER TABLE "transaction_alerts" DROP CONSTRAINT "transaction_alerts_userId_fkey";

-- DropTable
DROP TABLE "transaction_alerts";

-- CreateTable
CREATE TABLE "alerts" (
    "id" UUID NOT NULL,
    "transactionId" UUID,
    "accountId" UUID,
    "alertType" "AlertType" NOT NULL DEFAULT 'TRANSACTION',
    "userId" UUID NOT NULL,
    "riskLevel" "RiskLevel" NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "isResolved" BOOLEAN NOT NULL DEFAULT false,
    "resolvedAt" TIMESTAMP(3),
    "resolutionNotes" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "alerts_transactionId_userId_idx" ON "alerts"("transactionId", "userId");

-- CreateIndex
CREATE INDEX "alerts_accountId_userId_idx" ON "alerts"("accountId", "userId");

-- CreateIndex
CREATE INDEX "alerts_transactionId_idx" ON "alerts"("transactionId");

-- CreateIndex
CREATE INDEX "alerts_accountId_idx" ON "alerts"("accountId");

-- CreateIndex
CREATE INDEX "alerts_userId_idx" ON "alerts"("userId");

-- CreateIndex
CREATE INDEX "alerts_riskLevel_idx" ON "alerts"("riskLevel");

-- CreateIndex
CREATE INDEX "alerts_alertType_idx" ON "alerts"("alertType");

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
