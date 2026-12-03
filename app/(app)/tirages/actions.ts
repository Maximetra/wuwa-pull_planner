"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { parisToUtc, parseYmd } from "@/lib/pulls/schedule";
import { prisma } from "@/lib/prisma";

export type SaveResult = { ok: true } | { ok: false; error: string };

async function requireUserId(): Promise<string> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Non connecté");
  return session.user.id;
}

const stock = z.number().int().min(0).max(10_000_000);
const pity = z.number().int().min(0).max(79);

const settingsSchema = z.object({
  astrite: stock,
  lunite: stock,
  radiantTide: stock,
  lustrousTide: stock,
  forgingTide: stock,
  afterglowCoral: stock,
  characterPity: pity,
  characterGuaranteed: z.boolean(),
  weaponPity: pity,
  dailyAstrite: stock,
  versionAstrite: stock,
  subscriptionEnabled: z.boolean(),
  subscriptionAstrite: stock,
  convertCoralToTides: z.boolean(),
  convertCoralToWaveband: z.boolean(),
  scenario: z.enum(["BEST", "AVERAGE", "WORST"]),
  showSpoilers: z.boolean(),
  includeReruns: z.boolean(),
});

const incomeSchema = z
  .array(
    z.object({
      type: z.enum(["ASTRITE", "RADIANT_TIDE", "FORGING_TIDE", "LUNITE"]),
      amount: stock,
      frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "PER_VERSION", "ONCE"]),
      onceOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
    }),
  )
  .max(50);

const planSchema = z.object({
  characterOwned: z.number().int().min(0).max(7),
  characterTarget: z.number().int().min(0).max(7),
  weaponOwned: z.number().int().min(0).max(5),
  weaponTarget: z.number().int().min(0).max(5),
  extraLunite: stock,
  extraRadiantTide: stock,
  extraForgingTide: stock,
});

const fail = (error: unknown): SaveResult => ({
  ok: false,
  error: (error as { message?: string } | null)?.message ?? "L'enregistrement a échoué.",
});

export async function saveSettings(input: unknown): Promise<SaveResult> {
  try {
    const userId = await requireUserId();
    const data = settingsSchema.parse(input);
    await prisma.plannerSettings.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

/** Remplace la liste complète des revenus supplémentaires du joueur. */
export async function saveExtraIncomes(input: unknown): Promise<SaveResult> {
  try {
    const userId = await requireUserId();
    const incomes = incomeSchema.parse(input);
    await prisma.$transaction([
      prisma.extraIncome.deleteMany({ where: { userId } }),
      prisma.extraIncome.createMany({
        data: incomes.map((income) => ({
          userId,
          type: income.type,
          amount: income.amount,
          frequency: income.frequency,
          onceAt:
            income.frequency === "ONCE" && income.onceOn
              ? parisToUtc(parseYmd(income.onceOn), 5)
              : null,
        })),
      }),
    ]);
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}

/** Remplace l'ensemble des plans du joueur (clé = id de la bannière). */
export async function savePlans(input: unknown): Promise<SaveResult> {
  try {
    const userId = await requireUserId();
    const plans = z.record(z.string(), planSchema).parse(input);
    const ids = Object.keys(plans).map(Number).filter((n) => Number.isInteger(n));

    const existing = await prisma.banner.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    });
    const valid = existing.map((b) => b.id);

    await prisma.$transaction([
      prisma.pullPlan.deleteMany({ where: { userId, bannerId: { notIn: valid } } }),
      ...valid.map((bannerId) =>
        prisma.pullPlan.upsert({
          where: { userId_bannerId: { userId, bannerId } },
          update: plans[String(bannerId)],
          create: { userId, bannerId, ...plans[String(bannerId)] },
        }),
      ),
    ]);
    return { ok: true };
  } catch (error) {
    return fail(error);
  }
}
