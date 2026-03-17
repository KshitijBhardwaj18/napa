-- CreateEnum
CREATE TYPE "TransactionRiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "riskLevel" "TransactionRiskLevel" NOT NULL DEFAULT 'MEDIUM';
