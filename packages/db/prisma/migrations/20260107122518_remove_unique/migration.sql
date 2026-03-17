/*
  Warnings:

  - A unique constraint covering the columns `[accountId,institutionIdentifier,accountNumber,type,subtype]` on the table `plaid_accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "plaid_accounts_accountId_institutionIdentifier_accountIdent_key";

-- CreateIndex
CREATE UNIQUE INDEX "plaid_accounts_accountId_institutionIdentifier_accountNumbe_key" ON "plaid_accounts"("accountId", "institutionIdentifier", "accountNumber", "type", "subtype");
