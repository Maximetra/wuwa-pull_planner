/*
  Warnings:

  - A unique constraint covering the columns `[versionId,phase,characterId]` on the table `Banner` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Banner_versionId_phase_key";

-- AlterTable
ALTER TABLE "Character" ALTER COLUMN "releaseDate" SET DEFAULT '2024-05-23';

-- AlterTable
ALTER TABLE "Weapon" ALTER COLUMN "releaseDate" SET DEFAULT '2024-05-23';

-- CreateIndex
CREATE INDEX "Banner_versionId_phase_idx" ON "Banner"("versionId", "phase");

-- CreateIndex
CREATE UNIQUE INDEX "Banner_versionId_phase_characterId_key" ON "Banner"("versionId", "phase", "characterId");
