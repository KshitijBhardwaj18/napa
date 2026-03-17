/*
  Warnings:

  - A unique constraint covering the columns `[accountIdentifier]` on the table `accounts` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `plaidItemId` to the `accounts` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "PlaidItemStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- DropIndex
DROP INDEX "accounts_userId_institutionIdentifier_accountNumber_account_key";

-- AlterTable
ALTER TABLE "accounts" ADD COLUMN     "plaidItemId" UUID NOT NULL;

-- CreateTable
CREATE TABLE "plaid_items" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "accessToken" TEXT NOT NULL,
    "itemIdentifier" TEXT NOT NULL,
    "institutionIdentifier" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "status" "PlaidItemStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plaid_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "plaid_items_itemIdentifier_key" ON "plaid_items"("itemIdentifier");

-- CreateIndex
CREATE INDEX "plaid_items_accessToken_idx" ON "plaid_items"("accessToken");

-- CreateIndex
CREATE INDEX "plaid_items_itemIdentifier_idx" ON "plaid_items"("itemIdentifier");

-- CreateIndex
CREATE INDEX "plaid_items_institutionIdentifier_idx" ON "plaid_items"("institutionIdentifier");

-- CreateIndex
CREATE INDEX "plaid_items_status_idx" ON "plaid_items"("status");

-- CreateIndex
CREATE INDEX "plaid_items_userId_idx" ON "plaid_items"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "accounts_accountIdentifier_key" ON "accounts"("accountIdentifier");

-- AddForeignKey
ALTER TABLE "plaid_items" ADD CONSTRAINT "plaid_items_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_plaidItemId_fkey" FOREIGN KEY ("plaidItemId") REFERENCES "plaid_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
