/*
  Warnings:

  - A unique constraint covering the columns `[accountId,institutionIdentifier,accountIdentifier,accountNumber,type,subtype]` on the table `plaid_accounts` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `accountIdentifier` to the `plaid_accounts` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "plaid_accounts_accountId_institutionIdentifier_accountNumbe_key";

-- AlterTable
ALTER TABLE "plaid_accounts" ADD COLUMN     "accountIdentifier" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "plaid_accounts_accountId_institutionIdentifier_accountIdent_key" ON "plaid_accounts"("accountId", "institutionIdentifier", "accountIdentifier", "accountNumber", "type", "subtype");
