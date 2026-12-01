/*
  Warnings:

  - You are about to drop the column `endsAt` on the `Banner` table. All the data in the column will be lost.
  - You are about to drop the column `hardPity` on the `Banner` table. All the data in the column will be lost.
  - You are about to drop the column `kind` on the `Banner` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Banner` table. All the data in the column will be lost.
  - You are about to drop the column `startsAt` on the `Banner` table. All the data in the column will be lost.
  - You are about to drop the column `note` on the `PullPlan` table. All the data in the column will be lost.
  - You are about to drop the column `plannedPulls` on the `PullPlan` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `PullPlan` table. All the data in the column will be lost.
  - You are about to drop the column `afterglow_coral` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `astrite` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `forging_tide` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `lunite` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `lustrous_tide` on the `user` table. All the data in the column will be lost.
  - You are about to drop the column `radiant_tide` on the `user` table. All the data in the column will be lost.
  - You are about to drop the `ResourceSnapshot` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserPity` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserSettings` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_BannerToCharacter` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_BannerToWeapon` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[versionId,phase]` on the table `Banner` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `characterId` to the `Banner` table without a default value. This is not possible if the table is not empty.
  - Added the required column `phase` to the `Banner` table without a default value. This is not possible if the table is not empty.
  - Added the required column `versionId` to the `Banner` table without a default value. This is not possible if the table is not empty.
  - Added the required column `weaponId` to the `Banner` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "PlannerScenario" AS ENUM ('BEST', 'AVERAGE', 'WORST');

-- CreateEnum
CREATE TYPE "ExtraIncomeType" AS ENUM ('ASTRITE', 'RADIANT_TIDE', 'FORGING_TIDE', 'LUNITE');

-- CreateEnum
CREATE TYPE "ExtraIncomeFrequency" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'PER_VERSION', 'ONCE');

-- DropForeignKey
ALTER TABLE "ResourceSnapshot" DROP CONSTRAINT "ResourceSnapshot_userId_fkey";

-- DropForeignKey
ALTER TABLE "UserPity" DROP CONSTRAINT "UserPity_userId_fkey";

-- DropForeignKey
ALTER TABLE "UserSettings" DROP CONSTRAINT "UserSettings_userId_fkey";

-- DropForeignKey
ALTER TABLE "_BannerToCharacter" DROP CONSTRAINT "_BannerToCharacter_A_fkey";

-- DropForeignKey
ALTER TABLE "_BannerToCharacter" DROP CONSTRAINT "_BannerToCharacter_B_fkey";

-- DropForeignKey
ALTER TABLE "_BannerToWeapon" DROP CONSTRAINT "_BannerToWeapon_A_fkey";

-- DropForeignKey
ALTER TABLE "_BannerToWeapon" DROP CONSTRAINT "_BannerToWeapon_B_fkey";

-- DropIndex
DROP INDEX "Banner_startsAt_idx";

-- AlterTable
ALTER TABLE "Banner" DROP COLUMN "endsAt",
DROP COLUMN "hardPity",
DROP COLUMN "kind",
DROP COLUMN "name",
DROP COLUMN "startsAt",
ADD COLUMN     "characterId" INTEGER NOT NULL,
ADD COLUMN     "phase" INTEGER NOT NULL,
ADD COLUMN     "versionId" INTEGER NOT NULL,
ADD COLUMN     "weaponId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Character" ALTER COLUMN "releaseDate" SET DEFAULT '2024-05-23';

-- AlterTable
ALTER TABLE "PullPlan" DROP COLUMN "note",
DROP COLUMN "plannedPulls",
DROP COLUMN "status",
ADD COLUMN     "characterOwned" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "characterTarget" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "extraForgingTide" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "extraLunite" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "extraRadiantTide" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "weaponOwned" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "weaponTarget" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Weapon" ALTER COLUMN "releaseDate" SET DEFAULT '2024-05-23';

-- AlterTable
ALTER TABLE "user" DROP COLUMN "afterglow_coral",
DROP COLUMN "astrite",
DROP COLUMN "forging_tide",
DROP COLUMN "lunite",
DROP COLUMN "lustrous_tide",
DROP COLUMN "radiant_tide";

-- DropTable
DROP TABLE "ResourceSnapshot";

-- DropTable
DROP TABLE "UserPity";

-- DropTable
DROP TABLE "UserSettings";

-- DropTable
DROP TABLE "_BannerToCharacter";

-- DropTable
DROP TABLE "_BannerToWeapon";

-- DropEnum
DROP TYPE "BannerKind";

-- DropEnum
DROP TYPE "PlanStatus";

-- DropEnum
DROP TYPE "Scenario";

-- CreateTable
CREATE TABLE "Version" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(10) NOT NULL,
    "startsOn" DATE NOT NULL,

    CONSTRAINT "Version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlannerSettings" (
    "userId" TEXT NOT NULL,
    "astrite" INTEGER NOT NULL DEFAULT 0,
    "lunite" INTEGER NOT NULL DEFAULT 0,
    "radiantTide" INTEGER NOT NULL DEFAULT 0,
    "lustrousTide" INTEGER NOT NULL DEFAULT 0,
    "forgingTide" INTEGER NOT NULL DEFAULT 0,
    "afterglowCoral" INTEGER NOT NULL DEFAULT 0,
    "characterPity" INTEGER NOT NULL DEFAULT 0,
    "characterGuaranteed" BOOLEAN NOT NULL DEFAULT false,
    "weaponPity" INTEGER NOT NULL DEFAULT 0,
    "dailyAstrite" INTEGER NOT NULL DEFAULT 60,
    "versionAstrite" INTEGER NOT NULL DEFAULT 11500,
    "subscriptionEnabled" BOOLEAN NOT NULL DEFAULT false,
    "subscriptionAstrite" INTEGER NOT NULL DEFAULT 90,
    "convertCoralToTides" BOOLEAN NOT NULL DEFAULT false,
    "convertCoralToWaveband" BOOLEAN NOT NULL DEFAULT false,
    "scenario" "PlannerScenario" NOT NULL DEFAULT 'AVERAGE',
    "showSpoilers" BOOLEAN NOT NULL DEFAULT false,
    "includeReruns" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PlannerSettings_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "ExtraIncome" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "ExtraIncomeType" NOT NULL,
    "amount" INTEGER NOT NULL,
    "frequency" "ExtraIncomeFrequency" NOT NULL,
    "onceAt" TIMESTAMP(3),

    CONSTRAINT "ExtraIncome_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Version_name_key" ON "Version"("name");

-- CreateIndex
CREATE INDEX "ExtraIncome_userId_idx" ON "ExtraIncome"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Banner_versionId_phase_key" ON "Banner"("versionId", "phase");

-- AddForeignKey
ALTER TABLE "Banner" ADD CONSTRAINT "Banner_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "Version"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Banner" ADD CONSTRAINT "Banner_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Banner" ADD CONSTRAINT "Banner_weaponId_fkey" FOREIGN KEY ("weaponId") REFERENCES "Weapon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlannerSettings" ADD CONSTRAINT "PlannerSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExtraIncome" ADD CONSTRAINT "ExtraIncome_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
