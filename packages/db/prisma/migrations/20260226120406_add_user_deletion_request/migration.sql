-- CreateEnum
CREATE TYPE "UserDeletionStatus" AS ENUM ('PENDING', 'DELETED');

-- CreateTable
CREATE TABLE "user_deletion_requests" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "status" "UserDeletionStatus" NOT NULL DEFAULT 'PENDING',
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleteAfter" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "reason" TEXT,

    CONSTRAINT "user_deletion_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_deletion_requests_userId_key" ON "user_deletion_requests"("userId");

-- CreateIndex
CREATE INDEX "user_deletion_requests_status_deleteAfter_idx" ON "user_deletion_requests"("status", "deleteAfter");
