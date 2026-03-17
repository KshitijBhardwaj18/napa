-- AlterEnum
ALTER TYPE "AccountSubtype" ADD VALUE 'LOAN';

-- AlterTable
ALTER TABLE "life_insurance_accounts" ALTER COLUMN "cashValue" DROP NOT NULL;
