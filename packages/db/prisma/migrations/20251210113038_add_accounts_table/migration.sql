-- CreateEnum
CREATE TYPE "AccountConnectionType" AS ENUM ('PLAID', 'MANUAL');

-- CreateEnum
CREATE TYPE "AccountHealthStatus" AS ENUM ('HEALTHY', 'UNHEALTHY', 'NEEDS_ATTENTION');

-- CreateTable
CREATE TABLE "accounts" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "connectionType" "AccountConnectionType" NOT NULL,
    "accountType" TEXT NOT NULL,
    "accountSubtype" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "institutionIdentifier" TEXT NOT NULL,
    "accountIdentifier" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "currentBalance" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL,
    "healthStatus" "AccountHealthStatus" NOT NULL DEFAULT 'HEALTHY',
    "completenessPercentage" INTEGER NOT NULL DEFAULT 50,
    "lastSyncAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "accounts_userId_idx" ON "accounts"("userId");

-- CreateIndex
CREATE INDEX "accounts_updatedAt_idx" ON "accounts"("updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_accountIdentifier_key" ON "accounts"("accountIdentifier");
