/*
  Warnings:

  - You are about to drop the column `securityAlertNotifications` on the `notification_preferences` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "notification_preferences" DROP COLUMN "securityAlertNotifications",
ADD COLUMN     "financialAlertNotifications" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "financial_reports" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "reportDate" TIMESTAMP(3) NOT NULL,
    "s3Key" TEXT NOT NULL,
    "s3Url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "financial_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "financial_reports_userId_reportDate_idx" ON "financial_reports"("userId", "reportDate");

-- AddForeignKey
ALTER TABLE "financial_reports" ADD CONSTRAINT "financial_reports_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
