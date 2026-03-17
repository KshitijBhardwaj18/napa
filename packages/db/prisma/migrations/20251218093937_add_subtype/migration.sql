/*
  Warnings:

  - You are about to drop the column `category` on the `accounts` table. All the data in the column will be lost.
  - Added the required column `subtype` to the `accounts` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `type` on the `accounts` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('BANK', 'INVESTMENT', 'LIABILITY', 'INSURANCE', 'REAL_ESTATE', 'INVESTMENT_PRETAX', 'OTHER');

-- AlterTable
ALTER TABLE "accounts" DROP COLUMN "category",
ADD COLUMN     "subtype" TEXT NOT NULL,
DROP COLUMN "type",
ADD COLUMN     "type" "AccountType" NOT NULL;

-- DropEnum
DROP TYPE "AccountCategory";
