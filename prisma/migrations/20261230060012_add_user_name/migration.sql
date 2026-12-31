-- Add the name column with a temporary default
ALTER TABLE "User"
ADD COLUMN "name" TEXT NOT NULL DEFAULT 'Pennywise User';