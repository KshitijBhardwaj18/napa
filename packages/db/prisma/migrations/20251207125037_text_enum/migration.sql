/*
  Warnings:

  - The values [SMS] on the enum `AuthenticationMethod` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AuthenticationMethod_new" AS ENUM ('TEXT', 'EMAIL');
ALTER TABLE "otps" ALTER COLUMN "method" TYPE "AuthenticationMethod_new" USING ("method"::text::"AuthenticationMethod_new");
ALTER TABLE "user_auths" ALTER COLUMN "twoFactorMethod" TYPE "AuthenticationMethod_new" USING ("twoFactorMethod"::text::"AuthenticationMethod_new");
ALTER TYPE "AuthenticationMethod" RENAME TO "AuthenticationMethod_old";
ALTER TYPE "AuthenticationMethod_new" RENAME TO "AuthenticationMethod";
DROP TYPE "AuthenticationMethod_old";
COMMIT;
