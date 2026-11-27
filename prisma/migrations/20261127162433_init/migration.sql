-- AlterTable
ALTER TABLE "Character" ALTER COLUMN "releaseDate" SET DEFAULT '2024-05-23';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "afterglow_coral" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lunite" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Weapon" ALTER COLUMN "releaseDate" SET DEFAULT '2024-05-23';
