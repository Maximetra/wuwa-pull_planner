-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "BannerKind" AS ENUM ('CHARACTER', 'WEAPON');

-- CreateEnum
CREATE TYPE "PlanStatus" AS ENUM ('PLANNED', 'SKIPPED', 'DONE');

-- CreateEnum
CREATE TYPE "Scenario" AS ENUM ('BEST', 'AVERAGE', 'WORST');

-- CreateTable
CREATE TABLE "Element" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,

    CONSTRAINT "Element_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ressource" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,

    CONSTRAINT "Ressource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ascension" (
    "id" SERIAL NOT NULL,
    "lfName" VARCHAR(50) NOT NULL,
    "lfImage" VARCHAR(255) NOT NULL,
    "mfName" VARCHAR(50) NOT NULL,
    "mfImage" VARCHAR(255) NOT NULL,
    "hfName" VARCHAR(50) NOT NULL,
    "hfImage" VARCHAR(255) NOT NULL,
    "ffName" VARCHAR(50) NOT NULL,
    "ffImage" VARCHAR(255) NOT NULL,

    CONSTRAINT "Ascension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResonatorAscension" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,

    CONSTRAINT "ResonatorAscension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeaponAscension" (
    "id" SERIAL NOT NULL,
    "greenName" VARCHAR(50) NOT NULL,
    "greenImage" VARCHAR(255) NOT NULL,
    "blueName" VARCHAR(50) NOT NULL,
    "blueImage" VARCHAR(255) NOT NULL,
    "purpleName" VARCHAR(50) NOT NULL,
    "purpleImage" VARCHAR(255) NOT NULL,
    "yellowName" VARCHAR(50) NOT NULL,
    "yellowImage" VARCHAR(255) NOT NULL,

    CONSTRAINT "WeaponAscension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkillUpgrade" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,

    CONSTRAINT "SkillUpgrade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeaponType" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,

    CONSTRAINT "WeaponType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MainForte" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,

    CONSTRAINT "MainForte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MinorForte" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,

    CONSTRAINT "MinorForte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Weapon" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,
    "releaseDate" DATE NOT NULL DEFAULT '2024-05-23',
    "rarity" INTEGER NOT NULL DEFAULT 5,
    "weaponTypeId" INTEGER,
    "weaponAscensionId" INTEGER,
    "ascensionId" INTEGER,

    CONSTRAINT "Weapon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Character" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(30) NOT NULL,
    "image" VARCHAR(255) NOT NULL,
    "inherentSkill1" VARCHAR(255) NOT NULL,
    "inherentSkill2" VARCHAR(255) NOT NULL,
    "releaseDate" DATE NOT NULL DEFAULT '2024-05-23',
    "rarity" INTEGER NOT NULL DEFAULT 5,
    "mainForteId" INTEGER,
    "minorForteId" INTEGER,
    "elementId" INTEGER,
    "weaponTypeId" INTEGER,
    "ressourceId" INTEGER,
    "ascensionId" INTEGER,
    "skillUpgradeId" INTEGER,
    "resonatorAscensionId" INTEGER,
    "weaponAscensionId" INTEGER,

    CONSTRAINT "Character_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "username" VARCHAR(30) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "astrite" INTEGER NOT NULL DEFAULT 0,
    "radiant_tide" INTEGER NOT NULL DEFAULT 0,
    "lustrous_tide" INTEGER NOT NULL DEFAULT 0,
    "forging_tide" INTEGER NOT NULL DEFAULT 0,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserCharacter" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "characterId" INTEGER NOT NULL,
    "minLevel" INTEGER NOT NULL DEFAULT 1,
    "maxLevel" INTEGER NOT NULL DEFAULT 1,
    "minNormalAttackLevel" INTEGER NOT NULL DEFAULT 1,
    "maxNormalAttackLevel" INTEGER NOT NULL DEFAULT 1,
    "minResonanceSkillLevel" INTEGER NOT NULL DEFAULT 1,
    "maxResonanceSkillLevel" INTEGER NOT NULL DEFAULT 1,
    "minResonanceLiberationLevel" INTEGER NOT NULL DEFAULT 1,
    "maxResonanceLiberationLevel" INTEGER NOT NULL DEFAULT 1,
    "minForteCircuitLevel" INTEGER NOT NULL DEFAULT 1,
    "maxForteCircuitLevel" INTEGER NOT NULL DEFAULT 1,
    "minIntroSkillLevel" INTEGER NOT NULL DEFAULT 1,
    "maxIntroSkillLevel" INTEGER NOT NULL DEFAULT 1,
    "firstTierTrace1" BOOLEAN NOT NULL DEFAULT false,
    "firstTierTrace2" BOOLEAN NOT NULL DEFAULT false,
    "firstTierTrace3" BOOLEAN NOT NULL DEFAULT false,
    "firstTierTrace4" BOOLEAN NOT NULL DEFAULT false,
    "secondTierTrace1" BOOLEAN NOT NULL DEFAULT false,
    "secondTierTrace2" BOOLEAN NOT NULL DEFAULT false,
    "secondTierTrace3" BOOLEAN NOT NULL DEFAULT false,
    "secondTierTrace4" BOOLEAN NOT NULL DEFAULT false,
    "firstInherentSkill" BOOLEAN NOT NULL DEFAULT false,
    "secondInherentSkill" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "UserCharacter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserWeapon" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "weaponId" INTEGER NOT NULL,
    "minLevel" INTEGER NOT NULL DEFAULT 1,
    "maxLevel" INTEGER NOT NULL DEFAULT 1,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "UserWeapon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserRessource" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "ressourceId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "UserRessource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserAscension" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "ascensionId" INTEGER NOT NULL,
    "quantityLf" INTEGER NOT NULL DEFAULT 0,
    "quantityMf" INTEGER NOT NULL DEFAULT 0,
    "quantityHf" INTEGER NOT NULL DEFAULT 0,
    "quantityFf" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "UserAscension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserWeaponAscension" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "weaponAscensionId" INTEGER NOT NULL,
    "quantityGreen" INTEGER NOT NULL DEFAULT 0,
    "quantityBlue" INTEGER NOT NULL DEFAULT 0,
    "quantityPurple" INTEGER NOT NULL DEFAULT 0,
    "quantityYellow" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "UserWeaponAscension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserResonatorAscension" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "resonatorAscensionId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "UserResonatorAscension_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserSkillUpgrade" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "skillUpgradeId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "UserSkillUpgrade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Banner" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "BannerKind" NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "hardPity" INTEGER NOT NULL,

    CONSTRAINT "Banner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserSettings" (
    "userId" TEXT NOT NULL,
    "dailyIncome" INTEGER NOT NULL DEFAULT 0,
    "weeklyIncome" INTEGER NOT NULL DEFAULT 0,
    "monthlyIncome" INTEGER NOT NULL DEFAULT 0,
    "pullCost" INTEGER NOT NULL,
    "scenario" "Scenario" NOT NULL DEFAULT 'AVERAGE',

    CONSTRAINT "UserSettings_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "ResourceSnapshot" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "currency" INTEGER NOT NULL,
    "tickets" INTEGER NOT NULL DEFAULT 0,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResourceSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserPity" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "BannerKind" NOT NULL,
    "current" INTEGER NOT NULL DEFAULT 0,
    "guaranteed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "UserPity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PullPlan" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "bannerId" INTEGER NOT NULL,
    "status" "PlanStatus" NOT NULL DEFAULT 'PLANNED',
    "plannedPulls" INTEGER NOT NULL DEFAULT 0,
    "note" TEXT,

    CONSTRAINT "PullPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_BannerToCharacter" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_BannerToCharacter_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_BannerToWeapon" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_BannerToWeapon_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Element_name_key" ON "Element"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Element_image_key" ON "Element"("image");

-- CreateIndex
CREATE UNIQUE INDEX "Ressource_name_key" ON "Ressource"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Ressource_image_key" ON "Ressource"("image");

-- CreateIndex
CREATE UNIQUE INDEX "ResonatorAscension_name_key" ON "ResonatorAscension"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ResonatorAscension_image_key" ON "ResonatorAscension"("image");

-- CreateIndex
CREATE UNIQUE INDEX "SkillUpgrade_name_key" ON "SkillUpgrade"("name");

-- CreateIndex
CREATE UNIQUE INDEX "SkillUpgrade_image_key" ON "SkillUpgrade"("image");

-- CreateIndex
CREATE UNIQUE INDEX "WeaponType_name_key" ON "WeaponType"("name");

-- CreateIndex
CREATE UNIQUE INDEX "WeaponType_image_key" ON "WeaponType"("image");

-- CreateIndex
CREATE UNIQUE INDEX "MainForte_name_key" ON "MainForte"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MainForte_image_key" ON "MainForte"("image");

-- CreateIndex
CREATE UNIQUE INDEX "MinorForte_name_key" ON "MinorForte"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MinorForte_image_key" ON "MinorForte"("image");

-- CreateIndex
CREATE UNIQUE INDEX "Weapon_name_key" ON "Weapon"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Weapon_image_key" ON "Weapon"("image");

-- CreateIndex
CREATE UNIQUE INDEX "Character_name_key" ON "Character"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Character_image_key" ON "Character"("image");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "UserCharacter_userId_characterId_key" ON "UserCharacter"("userId", "characterId");

-- CreateIndex
CREATE UNIQUE INDEX "UserWeapon_userId_weaponId_key" ON "UserWeapon"("userId", "weaponId");

-- CreateIndex
CREATE UNIQUE INDEX "UserRessource_userId_ressourceId_key" ON "UserRessource"("userId", "ressourceId");

-- CreateIndex
CREATE UNIQUE INDEX "UserAscension_userId_ascensionId_key" ON "UserAscension"("userId", "ascensionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserWeaponAscension_userId_weaponAscensionId_key" ON "UserWeaponAscension"("userId", "weaponAscensionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserResonatorAscension_userId_resonatorAscensionId_key" ON "UserResonatorAscension"("userId", "resonatorAscensionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserSkillUpgrade_userId_skillUpgradeId_key" ON "UserSkillUpgrade"("userId", "skillUpgradeId");

-- CreateIndex
CREATE INDEX "Banner_startsAt_idx" ON "Banner"("startsAt");

-- CreateIndex
CREATE INDEX "ResourceSnapshot_userId_recordedAt_idx" ON "ResourceSnapshot"("userId", "recordedAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserPity_userId_kind_key" ON "UserPity"("userId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "PullPlan_userId_bannerId_key" ON "PullPlan"("userId", "bannerId");

-- CreateIndex
CREATE INDEX "_BannerToCharacter_B_index" ON "_BannerToCharacter"("B");

-- CreateIndex
CREATE INDEX "_BannerToWeapon_B_index" ON "_BannerToWeapon"("B");

-- AddForeignKey
ALTER TABLE "Weapon" ADD CONSTRAINT "Weapon_weaponTypeId_fkey" FOREIGN KEY ("weaponTypeId") REFERENCES "WeaponType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Weapon" ADD CONSTRAINT "Weapon_weaponAscensionId_fkey" FOREIGN KEY ("weaponAscensionId") REFERENCES "WeaponAscension"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Weapon" ADD CONSTRAINT "Weapon_ascensionId_fkey" FOREIGN KEY ("ascensionId") REFERENCES "Ascension"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_mainForteId_fkey" FOREIGN KEY ("mainForteId") REFERENCES "MainForte"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_minorForteId_fkey" FOREIGN KEY ("minorForteId") REFERENCES "MinorForte"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_elementId_fkey" FOREIGN KEY ("elementId") REFERENCES "Element"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_weaponTypeId_fkey" FOREIGN KEY ("weaponTypeId") REFERENCES "WeaponType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_ressourceId_fkey" FOREIGN KEY ("ressourceId") REFERENCES "Ressource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_ascensionId_fkey" FOREIGN KEY ("ascensionId") REFERENCES "Ascension"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_skillUpgradeId_fkey" FOREIGN KEY ("skillUpgradeId") REFERENCES "SkillUpgrade"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_resonatorAscensionId_fkey" FOREIGN KEY ("resonatorAscensionId") REFERENCES "ResonatorAscension"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Character" ADD CONSTRAINT "Character_weaponAscensionId_fkey" FOREIGN KEY ("weaponAscensionId") REFERENCES "WeaponAscension"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCharacter" ADD CONSTRAINT "UserCharacter_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCharacter" ADD CONSTRAINT "UserCharacter_characterId_fkey" FOREIGN KEY ("characterId") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserWeapon" ADD CONSTRAINT "UserWeapon_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserWeapon" ADD CONSTRAINT "UserWeapon_weaponId_fkey" FOREIGN KEY ("weaponId") REFERENCES "Weapon"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRessource" ADD CONSTRAINT "UserRessource_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRessource" ADD CONSTRAINT "UserRessource_ressourceId_fkey" FOREIGN KEY ("ressourceId") REFERENCES "Ressource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAscension" ADD CONSTRAINT "UserAscension_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserAscension" ADD CONSTRAINT "UserAscension_ascensionId_fkey" FOREIGN KEY ("ascensionId") REFERENCES "Ascension"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserWeaponAscension" ADD CONSTRAINT "UserWeaponAscension_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserWeaponAscension" ADD CONSTRAINT "UserWeaponAscension_weaponAscensionId_fkey" FOREIGN KEY ("weaponAscensionId") REFERENCES "WeaponAscension"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserResonatorAscension" ADD CONSTRAINT "UserResonatorAscension_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserResonatorAscension" ADD CONSTRAINT "UserResonatorAscension_resonatorAscensionId_fkey" FOREIGN KEY ("resonatorAscensionId") REFERENCES "ResonatorAscension"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserSkillUpgrade" ADD CONSTRAINT "UserSkillUpgrade_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserSkillUpgrade" ADD CONSTRAINT "UserSkillUpgrade_skillUpgradeId_fkey" FOREIGN KEY ("skillUpgradeId") REFERENCES "SkillUpgrade"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserSettings" ADD CONSTRAINT "UserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceSnapshot" ADD CONSTRAINT "ResourceSnapshot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPity" ADD CONSTRAINT "UserPity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PullPlan" ADD CONSTRAINT "PullPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PullPlan" ADD CONSTRAINT "PullPlan_bannerId_fkey" FOREIGN KEY ("bannerId") REFERENCES "Banner"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BannerToCharacter" ADD CONSTRAINT "_BannerToCharacter_A_fkey" FOREIGN KEY ("A") REFERENCES "Banner"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BannerToCharacter" ADD CONSTRAINT "_BannerToCharacter_B_fkey" FOREIGN KEY ("B") REFERENCES "Character"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BannerToWeapon" ADD CONSTRAINT "_BannerToWeapon_A_fkey" FOREIGN KEY ("A") REFERENCES "Banner"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BannerToWeapon" ADD CONSTRAINT "_BannerToWeapon_B_fkey" FOREIGN KEY ("B") REFERENCES "Weapon"("id") ON DELETE CASCADE ON UPDATE CASCADE;
