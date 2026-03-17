-- AlterTable
ALTER TABLE "user_metadata" ADD COLUMN     "acceptedPrivacyVersionId" UUID,
ADD COLUMN     "acceptedTermsVersionId" UUID;
