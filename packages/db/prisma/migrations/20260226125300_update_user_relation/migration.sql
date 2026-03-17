-- AlterEnum
ALTER TYPE "UserDeletionStatus" ADD VALUE 'ACTIVE';

-- AddForeignKey
ALTER TABLE "user_deletion_requests" ADD CONSTRAINT "user_deletion_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
