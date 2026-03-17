/*
  Warnings:

  - A unique constraint covering the columns `[userId,inviterId]` on the table `delegates` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "user_auths" ALTER COLUMN "passwordHash" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "delegates_userId_inviterId_key" ON "delegates"("userId", "inviterId");
