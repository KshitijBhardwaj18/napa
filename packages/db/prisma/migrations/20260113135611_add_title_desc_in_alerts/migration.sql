/*
  Warnings:

  - You are about to drop the column `riskReason` on the `transaction_alerts` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "transaction_alerts" DROP COLUMN "riskReason",
ADD COLUMN     "description" TEXT,
ADD COLUMN     "title" TEXT;
