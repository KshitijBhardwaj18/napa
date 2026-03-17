-- DropIndex
DROP INDEX "alerts_alertType_idx";

-- DropIndex
DROP INDEX "alerts_riskLevel_idx";

-- CreateIndex
CREATE INDEX "alerts_transactionId_accountId_userId_idx" ON "alerts"("transactionId", "accountId", "userId");

-- CreateIndex
CREATE INDEX "alerts_riskLevel_userId_idx" ON "alerts"("riskLevel", "userId");

-- CreateIndex
CREATE INDEX "alerts_alertType_userId_idx" ON "alerts"("alertType", "userId");

-- CreateIndex
CREATE INDEX "alerts_alertType_riskLevel_userId_idx" ON "alerts"("alertType", "riskLevel", "userId");
