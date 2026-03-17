/*
  Warnings:

  - You are about to drop the column `riskLevel` on the `transactions` table. All the data in the column will be lost.
  - You are about to drop the column `riskReason` on the `transactions` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "RiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- DropIndex
DROP INDEX "transactions_authorizedDate_idx";

-- AlterTable
ALTER TABLE "transactions" DROP COLUMN "riskLevel",
DROP COLUMN "riskReason";

-- DropEnum
DROP TYPE "TransactionRiskLevel";

-- CreateTable
CREATE TABLE "transaction_alerts" (
    "id" UUID NOT NULL,
    "transactionId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "riskLevel" "RiskLevel" NOT NULL,
    "riskReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "transaction_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "transaction_alerts_transactionId_idx" ON "transaction_alerts"("transactionId");

-- CreateIndex
CREATE INDEX "transaction_alerts_userId_idx" ON "transaction_alerts"("userId");

-- CreateIndex
CREATE INDEX "transaction_alerts_riskLevel_idx" ON "transaction_alerts"("riskLevel");

-- CreateIndex
CREATE UNIQUE INDEX "transaction_alerts_transactionId_userId_key" ON "transaction_alerts"("transactionId", "userId");

-- CreateIndex
CREATE INDEX "transactions_date_idx" ON "transactions"("date");

-- CreateIndex
CREATE INDEX "transactions_description_idx" ON "transactions"("description");

-- CreateIndex
CREATE INDEX "transactions_paymentChannel_idx" ON "transactions"("paymentChannel");

-- AddForeignKey
ALTER TABLE "transaction_alerts" ADD CONSTRAINT "transaction_alerts_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction_alerts" ADD CONSTRAINT "transaction_alerts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
