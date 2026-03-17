-- AlterTable
ALTER TABLE "investment_accounts" ADD COLUMN     "jointAccountHolderName" TEXT;

-- AlterTable
ALTER TABLE "investment_pre_tax_accounts" ALTER COLUMN "employerContributionRate" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "liability_accounts" ADD COLUMN     "jointAccountHolderName" TEXT;
