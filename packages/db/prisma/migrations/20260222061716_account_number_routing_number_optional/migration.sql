-- AlterTable
ALTER TABLE "bank_accounts" ALTER COLUMN "accountNumber" DROP NOT NULL,
ALTER COLUMN "institutionRoutingNumber" DROP NOT NULL;

-- AlterTable
ALTER TABLE "investment_accounts" ALTER COLUMN "accountNumber" DROP NOT NULL;

-- AlterTable
ALTER TABLE "investment_pre_tax_accounts" ALTER COLUMN "accountNumber" DROP NOT NULL;

-- AlterTable
ALTER TABLE "liability_accounts" ALTER COLUMN "accountNumber" DROP NOT NULL;
