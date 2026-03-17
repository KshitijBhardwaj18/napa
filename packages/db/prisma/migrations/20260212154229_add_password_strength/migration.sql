-- CreateEnum
CREATE TYPE "PasswordStrength" AS ENUM ('WEAK', 'MEDIUM', 'STRONG');

-- AlterTable
ALTER TABLE "user_auths" ADD COLUMN     "passwordStrength" "PasswordStrength";
