-- DropForeignKey
ALTER TABLE "delegates" DROP CONSTRAINT "delegates_inviterId_fkey";

-- DropForeignKey
ALTER TABLE "delegates" DROP CONSTRAINT "delegates_userId_fkey";

-- DropForeignKey
ALTER TABLE "user_auths" DROP CONSTRAINT "user_auths_userId_fkey";

-- AddForeignKey
ALTER TABLE "user_auths" ADD CONSTRAINT "user_auths_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delegates" ADD CONSTRAINT "delegates_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "delegates" ADD CONSTRAINT "delegates_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
