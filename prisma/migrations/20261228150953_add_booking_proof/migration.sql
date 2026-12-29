-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "proofBytes" BYTEA,
ADD COLUMN     "proofName" TEXT,
ADD COLUMN     "proofSize" INTEGER,
ADD COLUMN     "proofType" TEXT;
