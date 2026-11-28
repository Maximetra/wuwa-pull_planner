/**
 * Import du catalogue depuis les exports JSON de l'ancienne base Django.
 *
 * Usage (depuis la racine du projet) :
 *   docker compose exec app npx tsx prisma/seed-catalogue.ts
 *
 * Les fichiers attendus sont dans prisma/seed-data/ et portent le nom des anciennes
 * tables : wuwa_element.json, wuwa_character.json, etc.
 *
 * Le script peut être relancé sans risque : les lignes dont l'id existe déjà sont ignorées.
 * Les ids d'origine sont conservés pour ne casser aucune référence.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const DATA_DIR = path.join(process.cwd(), "prisma", "seed-data");

async function load<T>(table: string): Promise<T[]> {
  const file = path.join(DATA_DIR, `${table}.json`);
  try {
    return JSON.parse(await readFile(file, "utf8")) as T[];
  } catch (error) {
    throw new Error(`Impossible de lire ${file} : ${(error as Error).message}`);
  }
}

const toDate = (value: string) => new Date(`${value}T00:00:00.000Z`);

/** Après un import avec ids explicites, la séquence auto-incrémentée doit repartir après le max. */
async function resetSequence(table: string) {
  await prisma.$queryRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'),
       COALESCE((SELECT MAX(id) FROM "${table}"), 1),
       (SELECT MAX(id) IS NOT NULL FROM "${table}"))`,
  );
}

interface Named {
  id: number;
  name: string;
  image: string;
}

interface AscensionRow {
  id: number;
  lf_name: string;
  lf_image: string;
  mf_name: string;
  mf_image: string;
  hf_name: string;
  hf_image: string;
  ff_name: string;
  ff_image: string;
}

interface WeaponAscensionRow {
  id: number;
  green_name: string;
  green_image: string;
  blue_name: string;
  blue_image: string;
  purple_name: string;
  purple_image: string;
  yellow_name: string;
  yellow_image: string;
}

interface WeaponRow {
  id: number;
  name: string;
  image: string;
  release_date: string;
  rarity: number;
  weapon_type_id: number | null;
  weapon_ascension_id: number | null;
  ascension_id: number | null;
}

interface CharacterRow {
  id: number;
  name: string;
  image: string;
  inherent_skill_1: string;
  inherent_skill_2: string;
  release_date: string;
  rarity: number;
  main_forte_id: number | null;
  minor_forte_id: number | null;
  element_id: number | null;
  weapon_type_id: number | null;
  ressource_id: number | null;
  ascension_id: number | null;
  skill_upgrade_id: number | null;
  resonator_ascension_id: number | null;
  weapon_ascension_id: number | null;
}

async function main() {
  // 1. Tables sans dépendance
  const elements = await load<Named>("wuwa_element");
  await prisma.element.createMany({ data: elements, skipDuplicates: true });

  const ressources = await load<Named>("wuwa_ressource");
  await prisma.ressource.createMany({ data: ressources, skipDuplicates: true });

  const resonatorAscensions = await load<Named>("wuwa_resonatorascension");
  await prisma.resonatorAscension.createMany({ data: resonatorAscensions, skipDuplicates: true });

  const skillUpgrades = await load<Named>("wuwa_skillupgrade");
  await prisma.skillUpgrade.createMany({ data: skillUpgrades, skipDuplicates: true });

  const weaponTypes = await load<Named>("wuwa_weapontype");
  await prisma.weaponType.createMany({ data: weaponTypes, skipDuplicates: true });

  const mainFortes = await load<Named>("wuwa_mainforte");
  await prisma.mainForte.createMany({ data: mainFortes, skipDuplicates: true });

  const minorFortes = await load<Named>("wuwa_minorforte");
  await prisma.minorForte.createMany({ data: minorFortes, skipDuplicates: true });

  const ascensions = await load<AscensionRow>("wuwa_ascension");
  await prisma.ascension.createMany({
    data: ascensions.map((r) => ({
      id: r.id,
      lfName: r.lf_name,
      lfImage: r.lf_image,
      mfName: r.mf_name,
      mfImage: r.mf_image,
      hfName: r.hf_name,
      hfImage: r.hf_image,
      ffName: r.ff_name,
      ffImage: r.ff_image,
    })),
    skipDuplicates: true,
  });

  const weaponAscensions = await load<WeaponAscensionRow>("wuwa_weaponascension");
  await prisma.weaponAscension.createMany({
    data: weaponAscensions.map((r) => ({
      id: r.id,
      greenName: r.green_name,
      greenImage: r.green_image,
      blueName: r.blue_name,
      blueImage: r.blue_image,
      purpleName: r.purple_name,
      purpleImage: r.purple_image,
      yellowName: r.yellow_name,
      yellowImage: r.yellow_image,
    })),
    skipDuplicates: true,
  });

  // 2. Tables qui dépendent des précédentes
  const weapons = await load<WeaponRow>("wuwa_weapon");
  await prisma.weapon.createMany({
    data: weapons.map((r) => ({
      id: r.id,
      name: r.name,
      image: r.image,
      releaseDate: toDate(r.release_date),
      rarity: r.rarity,
      weaponTypeId: r.weapon_type_id,
      weaponAscensionId: r.weapon_ascension_id,
      ascensionId: r.ascension_id,
    })),
    skipDuplicates: true,
  });

  const characters = await load<CharacterRow>("wuwa_character");
  await prisma.character.createMany({
    data: characters.map((r) => ({
      id: r.id,
      name: r.name,
      image: r.image,
      inherentSkill1: r.inherent_skill_1,
      inherentSkill2: r.inherent_skill_2,
      releaseDate: toDate(r.release_date),
      rarity: r.rarity,
      mainForteId: r.main_forte_id,
      minorForteId: r.minor_forte_id,
      elementId: r.element_id,
      weaponTypeId: r.weapon_type_id,
      ressourceId: r.ressource_id,
      ascensionId: r.ascension_id,
      skillUpgradeId: r.skill_upgrade_id,
      resonatorAscensionId: r.resonator_ascension_id,
      weaponAscensionId: r.weapon_ascension_id,
    })),
    skipDuplicates: true,
  });

  // 3. Séquences d'ids
  for (const table of [
    "Element",
    "Ressource",
    "ResonatorAscension",
    "SkillUpgrade",
    "WeaponType",
    "MainForte",
    "MinorForte",
    "Ascension",
    "WeaponAscension",
    "Weapon",
    "Character",
  ]) {
    await resetSequence(table);
  }

  console.log("Catalogue importé :", {
    elements: await prisma.element.count(),
    ressources: await prisma.ressource.count(),
    resonatorAscensions: await prisma.resonatorAscension.count(),
    skillUpgrades: await prisma.skillUpgrade.count(),
    weaponTypes: await prisma.weaponType.count(),
    mainFortes: await prisma.mainForte.count(),
    minorFortes: await prisma.minorForte.count(),
    ascensions: await prisma.ascension.count(),
    weaponAscensions: await prisma.weaponAscension.count(),
    weapons: await prisma.weapon.count(),
    characters: await prisma.character.count(),
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
