-- CreateTable
CREATE TABLE "user_metadata" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "hasAcceptedAITerms" BOOLEAN NOT NULL DEFAULT false,
    "acceptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_metadata_userId_key" ON "user_metadata"("userId");

-- CreateIndex
CREATE INDEX "user_metadata_userId_idx" ON "user_metadata"("userId");

-- AddForeignKey
ALTER TABLE "user_metadata" ADD CONSTRAINT "user_metadata_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
