-- AlterTable
ALTER TABLE "transaction_alerts" ADD COLUMN     "isResolved" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "resolutionNotes" JSONB,
ADD COLUMN     "resolvedAt" TIMESTAMP(3);
