/*
  Warnings:

  - You are about to drop the column `delegateId` on the `delegates` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId]` on the table `delegates` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userId` to the `delegates` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "delegates" DROP CONSTRAINT "delegates_delegateId_fkey";

-- DropIndex
DROP INDEX "delegates_delegateId_key";

-- AlterTable
ALTER TABLE "delegates" DROP COLUMN "delegateId",
ADD COLUMN     "userId" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "delegates_userId_key" ON "delegates"("userId");

-- AddForeignKey
ALTER TABLE "delegates" ADD CONSTRAINT "delegates_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
