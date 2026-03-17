/*
  Warnings:

  - You are about to drop the column `accountIdentifier` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `accountNumber` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `accountSubtype` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `accountType` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `currency` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `currentBalance` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `institutionIdentifier` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `institutionName` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `plaidItemId` on the `accounts` table. All the data in the column will be lost.
  - Added the required column `category` to the `accounts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `accounts` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AccountCategory" AS ENUM ('BANK', 'INVESTMENT', 'LIABILITY', 'INSURANCE', 'REAL_ESTATE', 'INVESTMENT_PRETAX', 'OTHER');

-- CreateEnum
CREATE TYPE "OwnershipType" AS ENUM ('INDIVIDUAL', 'JOINT', 'CUSTODIAL', 'TRUST', 'BUSINESS');

-- DropForeignKey
ALTER TABLE "accounts" DROP CONSTRAINT "accounts_plaidItemId_fkey";

-- DropIndex
DROP INDEX "accounts_userId_institutionIdentifier_accountNumber_account_key";

-- AlterTable
ALTER TABLE "accounts" DROP COLUMN "accountIdentifier",
DROP COLUMN "accountNumber",
DROP COLUMN "accountSubtype",
DROP COLUMN "accountType",
DROP COLUMN "currency",
DROP COLUMN "currentBalance",
DROP COLUMN "institutionIdentifier",
DROP COLUMN "institutionName",
DROP COLUMN "name",
DROP COLUMN "plaidItemId",
ADD COLUMN     "category" "AccountCategory" NOT NULL,
ADD COLUMN     "type" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "plaid_accounts" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "plaidItemId" UUID NOT NULL,
    "accountName" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "institutionIdentifier" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "currentBalance" DOUBLE PRECISION NOT NULL,
    "availableBalance" DOUBLE PRECISION,
    "currency" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "subtype" TEXT NOT NULL,
    "lastSyncedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plaid_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_accounts" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "accountName" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "currentBalance" DOUBLE PRECISION NOT NULL,
    "availableBalance" DOUBLE PRECISION,
    "institutionRoutingNumber" TEXT NOT NULL,
    "accountHolderName" TEXT NOT NULL,
    "ownershipType" "OwnershipType" NOT NULL,
    "jointAccountHolderName" TEXT,
    "beneficiaries" TEXT,
    "interestRate" DOUBLE PRECISION,
    "minimumBalance" DOUBLE PRECISION,
    "lowBalanceFee" DOUBLE PRECISION,
    "monthlyFee" DOUBLE PRECISION,
    "maturityDate" TIMESTAMP(3),
    "termInMonths" INTEGER,
    "autoRenewal" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "investment_accounts" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "accountName" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "currentBalance" DOUBLE PRECISION NOT NULL,
    "availableBalance" DOUBLE PRECISION,
    "accountHolderName" TEXT NOT NULL,
    "ownershipType" "OwnershipType" NOT NULL,
    "beneficiaries" TEXT,
    "yearToDateReturn" DOUBLE PRECISION,
    "managementFee" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "investment_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "investment_pre_tax_accounts" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "accountName" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "currentBalance" DOUBLE PRECISION NOT NULL,
    "availableBalance" DOUBLE PRECISION,
    "rmdStatus" TEXT,
    "ownershipType" "OwnershipType" NOT NULL,
    "beneficiaries" TEXT,
    "employerOrPlanSponsor" TEXT,
    "vestingStatus" TEXT,
    "lastContributionDate" TIMESTAMP(3),
    "contributionType" TEXT,
    "annualEmployerMatchRate" DOUBLE PRECISION,
    "employerMatchRate" DOUBLE PRECISION,
    "annualContributionLimit" DOUBLE PRECISION,
    "currentYearContributons" DOUBLE PRECISION,
    "expectedRetirementDate" TIMESTAMP(3),
    "vestingSchedule" TEXT,
    "penaltyExemptionEligibility" TEXT,
    "employerContributionRate" DOUBLE PRECISION,
    "contributionDeadlines" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "investment_pre_tax_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "liability_accounts" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "accountName" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "currentBalance" DOUBLE PRECISION NOT NULL,
    "availableBalance" DOUBLE PRECISION,
    "ownershipType" "OwnershipType" NOT NULL,
    "creditLimit" DOUBLE PRECISION,
    "expirationDate" TIMESTAMP(3),
    "purchaseAPR" DOUBLE PRECISION,
    "cashAdvanceAPR" DOUBLE PRECISION,
    "cashAdvanceLimit" DOUBLE PRECISION,
    "nextPaymentDueDate" TIMESTAMP(3),
    "annualFee" DOUBLE PRECISION,
    "lateFee" DOUBLE PRECISION,
    "overLimitFee" DOUBLE PRECISION,
    "originalLoanAmount" DOUBLE PRECISION,
    "annualInterestRate" DOUBLE PRECISION,
    "monthlyPayment" DOUBLE PRECISION,
    "termInYears" INTEGER,
    "currentLoanBalance" DOUBLE PRECISION,
    "propertyValue" DOUBLE PRECISION,
    "escrowBalance" DOUBLE PRECISION,
    "propertyAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "liability_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "life_insurance_accounts" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "accountName" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "policyNumber" TEXT NOT NULL,
    "ownershipType" "OwnershipType" NOT NULL,
    "beneficiaries" TEXT,
    "coverageAmount" DOUBLE PRECISION NOT NULL,
    "cashValue" DOUBLE PRECISION NOT NULL,
    "monthlyPremium" DOUBLE PRECISION NOT NULL,
    "policyStartDate" TIMESTAMP(3) NOT NULL,
    "policyEndDate" TIMESTAMP(3),
    "lastPremiumPaymentDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "life_insurance_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "real_estate_accounts" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "ownershipType" "OwnershipType" NOT NULL,
    "beneficiaries" TEXT,
    "purchasePrice" DOUBLE PRECISION NOT NULL,
    "currentValue" DOUBLE PRECISION,
    "annualPropertyTaxes" DOUBLE PRECISION,
    "annualHOAFees" DOUBLE PRECISION,
    "purchaseDate" TIMESTAMP(3) NOT NULL,
    "lastAppraisalDate" TIMESTAMP(3),
    "propertyAddress" TEXT,
    "tenantName" TEXT,
    "monthlyRent" DOUBLE PRECISION,
    "leaseStartDate" TIMESTAMP(3),
    "leaseEndDate" TIMESTAMP(3),
    "annualManagementFee" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "real_estate_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "plaid_accounts_accountId_institutionIdentifier_accountNumbe_key" ON "plaid_accounts"("accountId", "institutionIdentifier", "accountNumber", "type", "subtype");

-- CreateIndex
CREATE UNIQUE INDEX "plaid_accounts_accountId_key" ON "plaid_accounts"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "bank_accounts_accountId_key" ON "bank_accounts"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "investment_accounts_accountId_key" ON "investment_accounts"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "investment_pre_tax_accounts_accountId_key" ON "investment_pre_tax_accounts"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "liability_accounts_accountId_key" ON "liability_accounts"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "life_insurance_accounts_accountId_key" ON "life_insurance_accounts"("accountId");

-- CreateIndex
CREATE UNIQUE INDEX "real_estate_accounts_accountId_key" ON "real_estate_accounts"("accountId");

-- AddForeignKey
ALTER TABLE "plaid_accounts" ADD CONSTRAINT "plaid_accounts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plaid_accounts" ADD CONSTRAINT "plaid_accounts_plaidItemId_fkey" FOREIGN KEY ("plaidItemId") REFERENCES "plaid_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "investment_accounts" ADD CONSTRAINT "investment_accounts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "investment_pre_tax_accounts" ADD CONSTRAINT "investment_pre_tax_accounts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "liability_accounts" ADD CONSTRAINT "liability_accounts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "life_insurance_accounts" ADD CONSTRAINT "life_insurance_accounts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "real_estate_accounts" ADD CONSTRAINT "real_estate_accounts_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
