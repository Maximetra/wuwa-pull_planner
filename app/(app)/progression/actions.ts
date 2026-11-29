"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { InventoryKind } from "@/lib/progression/types";

async function requireUserId(): Promise<string> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Non connecté");
  return session.user.id;
}

const quantity = z.number().int().min(0).max(9999);
const level90 = z.number().int().min(1).max(90);
const level10 = z.number().int().min(1).max(10);

const characterSchema = z.object({
  minLevel: level90,
  maxLevel: level90,
  minNormalAttackLevel: level10,
  maxNormalAttackLevel: level10,
  minResonanceSkillLevel: level10,
  maxResonanceSkillLevel: level10,
  minResonanceLiberationLevel: level10,
  maxResonanceLiberationLevel: level10,
  minForteCircuitLevel: level10,
  maxForteCircuitLevel: level10,
  minIntroSkillLevel: level10,
  maxIntroSkillLevel: level10,
  firstTierTrace1: z.boolean(),
  firstTierTrace2: z.boolean(),
  firstTierTrace3: z.boolean(),
  firstTierTrace4: z.boolean(),
  secondTierTrace1: z.boolean(),
  secondTierTrace2: z.boolean(),
  secondTierTrace3: z.boolean(),
  secondTierTrace4: z.boolean(),
  firstInherentSkill: z.boolean(),
  secondInherentSkill: z.boolean(),
});

const weaponSchema = z.object({ minLevel: level90, maxLevel: level90 });

const done = () => revalidatePath("/progression");

// ── Inventaire ───────────────────────────────────────────────────────────

export async function saveInventory(
  kind: InventoryKind,
  id: number,
  quantities: Record<string, number>,
) {
  const userId = await requireUserId();
  const q = z.record(z.string(), quantity).parse(quantities);

  switch (kind) {
    case "ressource":
      await prisma.userRessource.upsert({
        where: { userId_ressourceId: { userId, ressourceId: id } },
        update: { quantity: q.quantity },
        create: { userId, ressourceId: id, quantity: q.quantity },
      });
      break;

    case "resonatorAscension":
      await prisma.userResonatorAscension.upsert({
        where: { userId_resonatorAscensionId: { userId, resonatorAscensionId: id } },
        update: { quantity: q.quantity },
        create: { userId, resonatorAscensionId: id, quantity: q.quantity },
      });
      break;

    case "skillUpgrade":
      await prisma.userSkillUpgrade.upsert({
        where: { userId_skillUpgradeId: { userId, skillUpgradeId: id } },
        update: { quantity: q.quantity },
        create: { userId, skillUpgradeId: id, quantity: q.quantity },
      });
      break;

    case "ascension": {
      const data = { quantityLf: q.lf, quantityMf: q.mf, quantityHf: q.hf, quantityFf: q.ff };
      await prisma.userAscension.upsert({
        where: { userId_ascensionId: { userId, ascensionId: id } },
        update: data,
        create: { userId, ascensionId: id, ...data },
      });
      break;
    }

    case "weaponAscension": {
      const data = {
        quantityGreen: q.green,
        quantityBlue: q.blue,
        quantityPurple: q.purple,
        quantityYellow: q.yellow,
      };
      await prisma.userWeaponAscension.upsert({
        where: { userId_weaponAscensionId: { userId, weaponAscensionId: id } },
        update: data,
        create: { userId, weaponAscensionId: id, ...data },
      });
      break;
    }
  }

  done();
}

// ── Personnages ──────────────────────────────────────────────────────────

/** Ajoute le personnage au suivi, ou met à jour sa progression. */
export async function saveUserCharacter(characterId: number, input: unknown) {
  const userId = await requireUserId();
  const data = characterSchema.parse(input);

  await prisma.userCharacter.upsert({
    where: { userId_characterId: { userId, characterId } },
    update: data,
    create: { userId, characterId, ...data },
  });
  done();
}

export async function setCharacterActive(characterId: number, active: boolean) {
  const userId = await requireUserId();
  await prisma.userCharacter.updateMany({ where: { userId, characterId }, data: { active } });
  done();
}

export async function removeCharacter(characterId: number) {
  const userId = await requireUserId();
  await prisma.userCharacter.deleteMany({ where: { userId, characterId } });
  done();
}

// ── Armes ────────────────────────────────────────────────────────────────

/** Ajoute l'arme au suivi, ou met à jour sa progression. */
export async function saveUserWeapon(weaponId: number, input: unknown) {
  const userId = await requireUserId();
  const data = weaponSchema.parse(input);

  await prisma.userWeapon.upsert({
    where: { userId_weaponId: { userId, weaponId } },
    update: data,
    create: { userId, weaponId, ...data },
  });
  done();
}

export async function setWeaponActive(weaponId: number, active: boolean) {
  const userId = await requireUserId();
  await prisma.userWeapon.updateMany({ where: { userId, weaponId }, data: { active } });
  done();
}

export async function removeWeapon(weaponId: number) {
  const userId = await requireUserId();
  await prisma.userWeapon.deleteMany({ where: { userId, weaponId } });
  done();
}
