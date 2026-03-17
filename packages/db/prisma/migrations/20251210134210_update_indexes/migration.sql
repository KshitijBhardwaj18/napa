/*
  Warnings:

  - A unique constraint covering the columns `[institutionIdentifier,accountNumber,accountType,accountSubtype]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "accounts_accountIdentifier_key";

-- CreateIndex
CREATE UNIQUE INDEX "accounts_institutionIdentifier_accountNumber_accountType_ac_key" ON "accounts"("institutionIdentifier", "accountNumber", "accountType", "accountSubtype");
