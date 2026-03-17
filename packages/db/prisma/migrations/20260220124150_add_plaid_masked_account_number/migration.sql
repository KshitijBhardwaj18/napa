/*
  Warnings:

  - A unique constraint covering the columns `[accountId,institutionIdentifier,type,subtype]` on the table `plaid_accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "plaid_accounts_accountId_institutionIdentifier_accountNumbe_key";

-- AlterTable
ALTER TABLE "plaid_accounts" ADD COLUMN     "maskedAccountNumber" TEXT NOT NULL DEFAULT '',
ALTER COLUMN "accountNumber" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "plaid_accounts_accountId_institutionIdentifier_type_subtype_key" ON "plaid_accounts"("accountId", "institutionIdentifier", "type", "subtype");
