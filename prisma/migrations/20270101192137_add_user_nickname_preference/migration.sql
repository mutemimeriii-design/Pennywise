-- AlterTable
ALTER TABLE "User" ADD COLUMN     "nickname" TEXT,
ADD COLUMN     "preferredName" TEXT NOT NULL DEFAULT 'FULL_NAME';
