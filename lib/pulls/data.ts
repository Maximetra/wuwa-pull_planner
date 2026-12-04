import { prisma } from "@/lib/prisma";
import { bannerWindow, toParisYmd, versionWindow } from "./schedule";
import {
  DEFAULT_SETTINGS,
  type BannerView,
  type ExtraIncomeState,
  type PlannerData,
  type PlanState,
  type SettingsState,
} from "./types";

const dateKey = (d: Date) => d.toISOString().slice(0, 10);
const ymdString = ({ y, m, d }: { y: number; m: number; d: number }) =>
  `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** Charge tout ce dont la page du planificateur a besoin pour un joueur. */
export async function getPlannerData(userId: string, now: Date): Promise<PlannerData> {
  const [settingsRow, incomeRows, planRows, versions] = await Promise.all([
    prisma.plannerSettings.findUnique({ where: { userId } }),
    prisma.extraIncome.findMany({ where: { userId }, orderBy: { id: "asc" } }),
    prisma.pullPlan.findMany({ where: { userId } }),
    prisma.version.findMany({
      orderBy: { startsOn: "asc" },
      include: {
        banners: { include: { character: true, weapon: true }, orderBy: [{ phase: "asc" }, { id: "asc" }] },
      },
    }),
  ]);

  const settings: SettingsState = settingsRow
    ? {
        astrite: settingsRow.astrite,
        lunite: settingsRow.lunite,
        radiantTide: settingsRow.radiantTide,
        lustrousTide: settingsRow.lustrousTide,
        forgingTide: settingsRow.forgingTide,
        afterglowCoral: settingsRow.afterglowCoral,
        characterPity: settingsRow.characterPity,
        characterGuaranteed: settingsRow.characterGuaranteed,
        weaponPity: settingsRow.weaponPity,
        dailyAstrite: settingsRow.dailyAstrite,
        versionAstrite: settingsRow.versionAstrite,
        subscriptionEnabled: settingsRow.subscriptionEnabled,
        subscriptionAstrite: settingsRow.subscriptionAstrite,
        convertCoralToTides: settingsRow.convertCoralToTides,
        convertCoralToWaveband: settingsRow.convertCoralToWaveband,
        scenario: settingsRow.scenario,
        showSpoilers: settingsRow.showSpoilers,
        includeReruns: settingsRow.includeReruns,
      }
    : DEFAULT_SETTINGS;

  const extraIncomes: ExtraIncomeState[] = incomeRows.map((row) => ({
    key: `db-${row.id}`,
    type: row.type,
    amount: row.amount,
    frequency: row.frequency,
    onceOn: row.onceAt ? ymdString(toParisYmd(row.onceAt)) : null,
  }));

  const banners: BannerView[] = [];
  const startTimes = new Set<number>();
  const phase2Times = new Set<number>();

  for (const version of versions) {
    const startsOn = dateKey(version.startsOn);
    const window = versionWindow(startsOn);
    startTimes.add(window.start.getTime());
    startTimes.add(window.nextStart.getTime());
    phase2Times.add(window.phase2Start.getTime());

    for (const banner of version.banners) {
      const { startsAt, endsAt } = bannerWindow(startsOn, banner.phase);
      if (endsAt <= now) continue; // bannière terminée

      // Rerun : le personnage est sorti avant le démarrage de cette version
      const isRerun = dateKey(banner.character.releaseDate) < startsOn;
      banners.push({
        id: banner.id,
        versionName: version.name,
        phase: banner.phase,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        isRerun,
        isSpoiler: !isRerun && startsAt > now,
        character: {
          id: banner.character.id,
          name: banner.character.name,
          image: banner.character.image,
        },
        weapon: { id: banner.weapon.id, name: banner.weapon.name, image: banner.weapon.image },
      });
    }
  }

  banners.sort(
    (a, b) =>
      a.startsAt.localeCompare(b.startsAt) ||
      Number(a.isRerun) - Number(b.isRerun) || // nouveau personnage avant les reruns
      a.id - b.id,
  );

  const bannerIds = new Set(banners.map((b) => b.id));
  const plans: Record<number, PlanState> = {};
  for (const plan of planRows) {
    if (!bannerIds.has(plan.bannerId)) continue;
    plans[plan.bannerId] = {
      characterOwned: plan.characterOwned,
      characterTarget: plan.characterTarget,
      weaponOwned: plan.weaponOwned,
      weaponTarget: plan.weaponTarget,
      extraLunite: plan.extraLunite,
      extraRadiantTide: plan.extraRadiantTide,
      extraForgingTide: plan.extraForgingTide,
    };
  }

  const future = (set: Set<number>) =>
    [...set]
      .filter((t) => t > now.getTime())
      .sort((a, b) => a - b)
      .map((t) => new Date(t).toISOString());

  return {
    nowIso: now.toISOString(),
    settings,
    extraIncomes,
    banners,
    plans,
    versionStarts: future(startTimes),
    versionPhase2Starts: future(phase2Times),
  };
}
