"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { ENTITIES, ENTITY_KEYS, type EntityKey } from "@/lib/admin/entities";
import { requireAdminAction } from "@/lib/admin/require-admin";
import { buildSchema, toDbData } from "@/lib/admin/validation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ActionResult = { ok: true } | { ok: false; error: string };

type Delegate = {
  create: (args: { data: Record<string, unknown> }) => Promise<unknown>;
  update: (args: { where: { id: number }; data: Record<string, unknown> }) => Promise<unknown>;
  delete: (args: { where: { id: number } }) => Promise<unknown>;
};

const delegateFor = (key: EntityKey) => (prisma as unknown as Record<EntityKey, Delegate>)[key];

function describeError(error: unknown, key?: EntityKey): string {
  const code = (error as { code?: string } | null)?.code;
  if (code === "P2002") {
    return key === "banner"
      ? "Ce personnage est déjà dans une bannière de cette partie de cette version."
      : "Cet élément existe déjà (même nom ou même image).";
  }
  if (code === "P2003") return "Une des références choisies n'existe pas.";
  if (code === "P2025") return "Élément introuvable.";
  return (error as { message?: string } | null)?.message ?? "L'opération a échoué.";
}

const ok = (): ActionResult => ({ ok: true });
const fail = (error: string): ActionResult => ({ ok: false, error });

// ── Catalogue ────────────────────────────────────────────────────────────

/** Crée (id = null) ou modifie une ligne du catalogue. */
export async function saveEntity(
  key: EntityKey,
  id: number | null,
  values: Record<string, unknown>,
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    if (!ENTITY_KEYS.includes(key)) return fail("Type inconnu.");

    const def = ENTITIES[key];
    const parsed = buildSchema(def).safeParse(values);

    if (key === "banner") {
      const { characterId, weaponId } = parsed.data as { characterId: number | null; weaponId: number | null };
      const character = characterId
        ? await prisma.character.findUnique({ where: { id: characterId } })
        : null;
      if (characterId && character?.rarity !== 5) return fail("Le personnage doit être de rareté 5.");

      if (weaponId) {
        if (!character) return fail("Choisissez d'abord un personnage.");
        const weapon = await prisma.weapon.findUnique({ where: { id: weaponId } });
        if (weapon?.rarity !== 5) return fail("L'arme doit être de rareté 5.");
        if (weapon.weaponTypeId !== character.weaponTypeId)
          return fail("Le type d'arme ne correspond pas à celui du personnage.");
      }
    }

    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Données invalides.");

    const data = toDbData(def, parsed.data as Record<string, unknown>);
    if (id == null) await delegateFor(key).create({ data });
    else await delegateFor(key).update({ where: { id }, data });

    revalidatePath("/admin/catalogue");
    revalidatePath("/progression");
    return ok();
  } catch (error) {
    return fail(describeError(error, key));
  }
}

export async function deleteEntity(key: EntityKey, id: number): Promise<ActionResult> {
  try {
    await requireAdminAction();
    if (!ENTITY_KEYS.includes(key)) return fail("Type inconnu.");

    await delegateFor(key).delete({ where: { id } });

    revalidatePath("/admin/catalogue");
    revalidatePath("/progression");
    return ok();
  } catch (error) {
    if ((error as { code?: string } | null)?.code === "P2003") {
      return fail("Suppression impossible : cet élément est encore utilisé (par une bannière, par exemple).");
    }
    return fail(describeError(error));
  }
}

// ── Joueurs ──────────────────────────────────────────────────────────────

const playerSchema = z.object({
  name: z.string().trim().min(1, "Nom requis").max(60, "Nom : 60 caractères maximum"),
  username: z
    .string()
    .trim()
    .min(3, "Pseudo : 3 caractères minimum")
    .max(30, "Pseudo : 30 caractères maximum")
    .regex(/^[A-Za-z0-9_]+$/, "Pseudo : lettres, chiffres et _ uniquement"),
  email: z
    .string()
    .trim()
    .max(255)
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "E-mail invalide"),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum").max(128),
});

const passwordSchema = z.string().min(8, "Mot de passe : 8 caractères minimum").max(128);

export async function createPlayer(input: unknown): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = playerSchema.safeParse(input);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Données invalides.");

    const { name, username, email, password } = parsed.data;
    const normalized = username.toLowerCase();

    await auth.api.createUser({
      body: {
        email: email || `${normalized}@wuwa-planner.local`,
        password,
        name,
        role: "user",
        data: { username: normalized, displayUsername: username },
      },
      headers: await headers(),
    });

    revalidatePath("/admin/joueurs");
    return ok();
  } catch (error) {
    return fail(describeError(error));
  }
}

export async function resetPlayerPassword(userId: string, newPassword: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = passwordSchema.safeParse(newPassword);
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Mot de passe invalide.");

    await auth.api.setUserPassword({
      body: { userId, newPassword: parsed.data },
      headers: await headers(),
    });
    return ok();
  } catch (error) {
    return fail(describeError(error));
  }
}

export async function setPlayerRole(userId: string, role: "admin" | "user"): Promise<ActionResult> {
  try {
    const session = await requireAdminAction();
    if (userId === session.user.id) return fail("Vous ne pouvez pas modifier votre propre rôle.");
    if (role !== "admin" && role !== "user") return fail("Rôle invalide.");

    await auth.api.setRole({ body: { userId, role }, headers: await headers() });

    revalidatePath("/admin/joueurs");
    return ok();
  } catch (error) {
    return fail(describeError(error));
  }
}

export async function deletePlayer(userId: string): Promise<ActionResult> {
  try {
    const session = await requireAdminAction();
    if (userId === session.user.id) return fail("Vous ne pouvez pas supprimer votre propre compte.");

    await auth.api.removeUser({ body: { userId }, headers: await headers() });

    revalidatePath("/admin/joueurs");
    return ok();
  } catch (error) {
    return fail(describeError(error));
  }
}