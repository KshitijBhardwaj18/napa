/*
  Warnings:

  - A unique constraint covering the columns `[userId,institutionIdentifier,accountNumber,accountType,accountSubtype]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "accounts_institutionIdentifier_accountNumber_accountType_ac_key";

-- CreateIndex
CREATE UNIQUE INDEX "accounts_userId_institutionIdentifier_accountNumber_account_key" ON "accounts"("userId", "institutionIdentifier", "accountNumber", "accountType", "accountSubtype");
