/*
  Warnings:

  - You are about to drop the column `acceptedAt` on the `user_metadata` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "user_metadata" DROP COLUMN "acceptedAt",
ADD COLUMN     "aiTermsAcceptedAt" TIMESTAMP(3);
