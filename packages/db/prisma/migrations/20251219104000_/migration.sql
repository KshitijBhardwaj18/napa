/*
  Warnings:

  - The values [K_403,K_457] on the enum `AccountSubtype` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AccountSubtype_new" AS ENUM ('CHECKING', 'SAVINGS', 'MONEY_MARKET', 'CD', 'SECURITIES', 'CRYPTO', 'K_401', 'B_403', 'B_457', 'TRADITIONAL_IRA', 'ROTH_IRA', 'SEP_IRA', 'SIMPLE_IRA', 'MORTGAGE', 'CREDIT_CARD', 'TERM_LIFE', 'WHOLE_LIFE', 'UNIVERSAL_LIFE', 'VARIABLE_LIFE', 'RENTAL_PROPERTY', 'PRIMARY_RESIDENCE', 'OTHER');
ALTER TABLE "accounts" ALTER COLUMN "subtype" TYPE "AccountSubtype_new" USING ("subtype"::text::"AccountSubtype_new");
ALTER TYPE "AccountSubtype" RENAME TO "AccountSubtype_old";
ALTER TYPE "AccountSubtype_new" RENAME TO "AccountSubtype";
DROP TYPE "AccountSubtype_old";
COMMIT;
