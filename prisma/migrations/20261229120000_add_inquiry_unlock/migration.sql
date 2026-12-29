ALTER TABLE "Inquiry"
ADD COLUMN "unlockedAt" TIMESTAMP(3),
ADD COLUMN "unlockToken" TEXT;

CREATE UNIQUE INDEX "Inquiry_unlockToken_key"
ON "Inquiry"("unlockToken");
