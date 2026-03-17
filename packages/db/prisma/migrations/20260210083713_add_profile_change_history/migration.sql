-- CreateTable
CREATE TABLE "profile_change_history" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "activity" JSONB[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profile_change_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "profile_change_history_userId_createdAt_idx" ON "profile_change_history"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "profile_change_history" ADD CONSTRAINT "profile_change_history_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
