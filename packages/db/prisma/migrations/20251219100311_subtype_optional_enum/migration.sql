/*
  Warnings:

  - The `subtype` column on the `accounts` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "AccountSubtype" AS ENUM ('CHECKING', 'SAVINGS', 'MONEY_MARKET', 'CD', 'SECURITIES', 'CRYPTO', 'K_401', 'K_403', 'K_457', 'B_457', 'TRADITIONAL_IRA', 'ROTH_IRA', 'SEP_IRA', 'SIMPLE_IRA', 'MORTGAGE', 'CREDIT_CARD', 'TERM_LIFE', 'WHOLE_LIFE', 'UNIVERSAL_LIFE', 'VARIABLE_LIFE', 'RENTAL_PROPERTY', 'PRIMARY_RESIDENCE');

-- AlterTable
ALTER TABLE "accounts" DROP COLUMN "subtype",
ADD COLUMN     "subtype" "AccountSubtype";
