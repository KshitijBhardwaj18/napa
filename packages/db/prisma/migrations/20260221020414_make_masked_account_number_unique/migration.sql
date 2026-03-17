/*
  Warnings:

  - A unique constraint covering the columns `[accountId,institutionIdentifier,maskedAccountNumber,type,subtype]` on the table `plaid_accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "plaid_accounts_accountId_institutionIdentifier_type_subtype_key";

-- AlterTable
ALTER TABLE "plaid_accounts" ALTER COLUMN "maskedAccountNumber" DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "plaid_accounts_accountId_institutionIdentifier_maskedAccoun_key" ON "plaid_accounts"("accountId", "institutionIdentifier", "maskedAccountNumber", "type", "subtype");
