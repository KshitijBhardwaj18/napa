/*
  Warnings:

  - The `activity` column on the `profile_change_history` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "profile_change_history" DROP COLUMN "activity",
ADD COLUMN     "activity" JSONB;
