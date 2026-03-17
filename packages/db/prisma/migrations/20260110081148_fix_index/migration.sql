-- DropIndex
DROP INDEX "transaction_alerts_transactionId_userId_key";

-- CreateIndex
CREATE INDEX "transaction_alerts_transactionId_userId_idx" ON "transaction_alerts"("transactionId", "userId");
