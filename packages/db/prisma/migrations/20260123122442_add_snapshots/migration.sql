-- CreateTable
CREATE TABLE "account_snapshots" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" "AccountType" NOT NULL,
    "subtype" "AccountSubtype" NOT NULL,
    "currentValue" DOUBLE PRECISION NOT NULL,
    "accountName" TEXT,
    "institutionName" TEXT,
    "accountNumber" TEXT,
    "interestRate" DOUBLE PRECISION,
    "yearToDateReturn" DOUBLE PRECISION,
    "creditLimit" DOUBLE PRECISION,
    "monthlyPremium" DOUBLE PRECISION,
    "snapshotDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "account_snapshots_userId_snapshotDate_idx" ON "account_snapshots"("userId", "snapshotDate");

-- CreateIndex
CREATE INDEX "account_snapshots_userId_idx" ON "account_snapshots"("userId");
