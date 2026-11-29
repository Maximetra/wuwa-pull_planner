/**
 * Import de la progression d'un joueur (inventaire, personnages et armes suivis).
 *
 * À lancer APRÈS l'import du catalogue et APRÈS la création du compte dans le nouveau site :
 *   docker compose exec app npx tsx prisma/seed-user.ts <pseudo> [id_django]
 *
 * <pseudo>    : le `username` du compte déjà créé dans la nouvelle base
 * [id_django] : l'ancien `user_id` Django à importer (1 par défaut)
 *
 * Le mot de passe de l'ancien site n'est PAS importé : il se définit à la création du compte.
 * Relançable sans risque : les lignes dont l'id existe déjà sont ignorées.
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

async function resetSequence(table: string) {
  await prisma.$queryRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"${table}"', 'id'),
       COALESCE((SELECT MAX(id) FROM "${table}"), 1),
       (SELECT MAX(id) IS NOT NULL FROM "${table}"))`,
  );
}

interface UserAscensionRow {
  id: number;
  user_id: number;
  ascension_id: number;
  quantity_lf: number;
  quantity_mf: number;
  quantity_hf: number;
  quantity_ff: number;
}

interface UserWeaponAscensionRow {
  id: number;
  user_id: number;
  weapon_ascension_id: number;
  quantity_green: number;
  quantity_blue: number;
  quantity_purple: number;
  quantity_yellow: number;
}

interface UserQuantityRow {
  id: number;
  user_id: number;
  quantity: number;
  resonator_ascension_id?: number;
  ressource_id?: number;
  skill_upgrade_id?: number;
}

interface UserCharacterRow {
  id: number;
  user_id: number;
  character_id: number;
  min_level: number;
  max_level: number;
  min_normal_attack_level: number;
  max_normal_attack_level: number;
  min_resonance_skill_level: number;
  max_resonance_skill_level: number;
  min_resonance_liberation_level: number;
  max_resonance_liberation_level: number;
  min_forte_circuit_level: number;
  max_forte_circuit_level: number;
  min_intro_skill_level: number;
  max_intro_skill_level: number;
  first_tier_trace1: boolean;
  first_tier_trace2: boolean;
  first_tier_trace3: boolean;
  first_tier_trace4: boolean;
  second_tier_trace1: boolean;
  second_tier_trace2: boolean;
  second_tier_trace3: boolean;
  second_tier_trace4: boolean;
  first_inherent_skill: boolean;
  second_inherent_skill: boolean;
  active: boolean;
}

interface UserWeaponRow {
  id: number;
  user_id: number;
  weapon_id: number;
  min_level: number;
  max_level: number;
  active: boolean;
}

async function main() {
  const [username, djangoUserIdArg] = process.argv.slice(2);
  if (!username) {
    throw new Error("Usage : npx tsx prisma/seed-user.ts <pseudo> [id_django]");
  }
  const djangoUserId = Number(djangoUserIdArg ?? 1);

  const user = await prisma.user.findUnique({ where: { username: username.toLowerCase() } });
  if (!user) {
    throw new Error(
      `Aucun compte "${username}" dans la nouvelle base. Créez-le d'abord via l'inscription du site.`,
    );
  }
  const userId = user.id;
  const mine = <T extends { user_id: number }>(rows: T[]) =>
    rows.filter((r) => r.user_id === djangoUserId);

  const ressources = mine(await load<UserQuantityRow>("wuwa_userressource"));
  await prisma.userRessource.createMany({
    data: ressources.map((r) => ({
      id: r.id,
      userId,
      ressourceId: r.ressource_id!,
      quantity: r.quantity,
    })),
    skipDuplicates: true,
  });

  const ascensions = mine(await load<UserAscensionRow>("wuwa_userascension"));
  await prisma.userAscension.createMany({
    data: ascensions.map((r) => ({
      id: r.id,
      userId,
      ascensionId: r.ascension_id,
      quantityLf: r.quantity_lf,
      quantityMf: r.quantity_mf,
      quantityHf: r.quantity_hf,
      quantityFf: r.quantity_ff,
    })),
    skipDuplicates: true,
  });

  const weaponAscensions = mine(await load<UserWeaponAscensionRow>("wuwa_userweaponascension"));
  await prisma.userWeaponAscension.createMany({
    data: weaponAscensions.map((r) => ({
      id: r.id,
      userId,
      weaponAscensionId: r.weapon_ascension_id,
      quantityGreen: r.quantity_green,
      quantityBlue: r.quantity_blue,
      quantityPurple: r.quantity_purple,
      quantityYellow: r.quantity_yellow,
    })),
    skipDuplicates: true,
  });

  const resonatorAscensions = mine(await load<UserQuantityRow>("wuwa_userresonatorascension"));
  await prisma.userResonatorAscension.createMany({
    data: resonatorAscensions.map((r) => ({
      id: r.id,
      userId,
      resonatorAscensionId: r.resonator_ascension_id!,
      quantity: r.quantity,
    })),
    skipDuplicates: true,
  });

  const skillUpgrades = mine(await load<UserQuantityRow>("wuwa_userskillupgrade"));
  await prisma.userSkillUpgrade.createMany({
    data: skillUpgrades.map((r) => ({
      id: r.id,
      userId,
      skillUpgradeId: r.skill_upgrade_id!,
      quantity: r.quantity,
    })),
    skipDuplicates: true,
  });

  const characters = mine(await load<UserCharacterRow>("wuwa_usercharacter"));
  await prisma.userCharacter.createMany({
    data: characters.map((r) => ({
      id: r.id,
      userId,
      characterId: r.character_id,
      minLevel: r.min_level,
      maxLevel: r.max_level,
      minNormalAttackLevel: r.min_normal_attack_level,
      maxNormalAttackLevel: r.max_normal_attack_level,
      minResonanceSkillLevel: r.min_resonance_skill_level,
      maxResonanceSkillLevel: r.max_resonance_skill_level,
      minResonanceLiberationLevel: r.min_resonance_liberation_level,
      maxResonanceLiberationLevel: r.max_resonance_liberation_level,
      minForteCircuitLevel: r.min_forte_circuit_level,
      maxForteCircuitLevel: r.max_forte_circuit_level,
      minIntroSkillLevel: r.min_intro_skill_level,
      maxIntroSkillLevel: r.max_intro_skill_level,
      firstTierTrace1: r.first_tier_trace1,
      firstTierTrace2: r.first_tier_trace2,
      firstTierTrace3: r.first_tier_trace3,
      firstTierTrace4: r.first_tier_trace4,
      secondTierTrace1: r.second_tier_trace1,
      secondTierTrace2: r.second_tier_trace2,
      secondTierTrace3: r.second_tier_trace3,
      secondTierTrace4: r.second_tier_trace4,
      firstInherentSkill: r.first_inherent_skill,
      secondInherentSkill: r.second_inherent_skill,
      active: r.active,
    })),
    skipDuplicates: true,
  });

  const weapons = mine(await load<UserWeaponRow>("wuwa_userweapon"));
  await prisma.userWeapon.createMany({
    data: weapons.map((r) => ({
      id: r.id,
      userId,
      weaponId: r.weapon_id,
      minLevel: r.min_level,
      maxLevel: r.max_level,
      active: r.active,
    })),
    skipDuplicates: true,
  });

  for (const table of [
    "UserRessource",
    "UserAscension",
    "UserWeaponAscension",
    "UserResonatorAscension",
    "UserSkillUpgrade",
    "UserCharacter",
    "UserWeapon",
  ]) {
    await resetSequence(table);
  }

  console.log(`Progression importée pour "${username}" (ancien user_id ${djangoUserId}) :`, {
    ressources: ressources.length,
    ascensions: ascensions.length,
    weaponAscensions: weaponAscensions.length,
    resonatorAscensions: resonatorAscensions.length,
    skillUpgrades: skillUpgrades.length,
    characters: characters.length,
    weapons: weapons.length,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
