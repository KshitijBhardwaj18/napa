/*
  Warnings:

  - The values [FULL_ACCESS] on the enum `DelegatePermissionLevel` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "DelegatePermissionLevel_new" AS ENUM ('FULL_VIEW', 'EDIT_ACCESS', 'LIMITED_VIEW');
ALTER TABLE "delegates" ALTER COLUMN "permissionLevel" TYPE "DelegatePermissionLevel_new" USING ("permissionLevel"::text::"DelegatePermissionLevel_new");
ALTER TYPE "DelegatePermissionLevel" RENAME TO "DelegatePermissionLevel_old";
ALTER TYPE "DelegatePermissionLevel_new" RENAME TO "DelegatePermissionLevel";
DROP TYPE "public"."DelegatePermissionLevel_old";
COMMIT;
