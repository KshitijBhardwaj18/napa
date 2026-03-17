/*
  Warnings:

  - Made the column `subtype` on table `accounts` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "accounts" ALTER COLUMN "subtype" SET NOT NULL;
