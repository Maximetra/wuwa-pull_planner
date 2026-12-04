import { describe, expect, it } from "vitest";
import { equivalent, simulate, type PlanEntry, type PlannerSettings } from "./engine";
import {
  copyCost,
  expectedPullsToFiveStar,
  hazard,
  pullsForCopies,
  type Scenario,
} from "./rules";
import {
  dailyResets,
  monthlyResets,
  parisToUtc,
  toParisYmd,
  versionWindow,
  weeklyResets,
} from "./schedule";

const iso = (d: Date) => d.toISOString();

describe("règles de pitié", () => {
  it("taux : base jusqu'à 65, 100 % au 80e tirage", () => {
    expect(hazard(1)).toBe(0.008);
    expect(hazard(65)).toBe(0.008);
    expect(hazard(80)).toBe(1);
    expect(hazard(72) > 0.008 && hazard(72) < 1).toBe(true);
  });

  it("à 79 tirages sans 5★, il en faut exactement un de plus", () => {
    expect(expectedPullsToFiveStar(79)).toBe(1);
  });

  it("la moyenne d'un 5★ depuis 0 est plausible (autour de 53 tirages)", () => {
    const e = expectedPullsToFiveStar(0);
    expect(e > 45 && e < 60).toBe(true);
  });

  it("la moyenne d'un personnage à l'affiche tourne autour de 80 tirages", () => {
    const e = copyCost("AVERAGE", { pity: 0, guaranteed: false }, false);
    expect(e > 70 && e < 95).toBe(true);
  });

  it("coût d'un exemplaire de personnage selon le scénario", () => {
    const fresh = { pity: 0, guaranteed: false };
    expect(copyCost("BEST", fresh, false)).toBe(80);
    expect(copyCost("WORST", fresh, false)).toBe(160);
    expect(copyCost("WORST", { pity: 0, guaranteed: true }, false)).toBe(80);
    expect(copyCost("BEST", { pity: 40, guaranteed: false }, false)).toBe(40);
    expect(copyCost("WORST", { pity: 40, guaranteed: false }, false)).toBe(120);
  });

  it("une arme est toujours garantie", () => {
    expect(copyCost("WORST", { pity: 0, guaranteed: false }, true)).toBe(80);
  });

  it("le scénario moyen est entre le meilleur et le pire", () => {
    const fresh = { pity: 0, guaranteed: false };
    const avg = copyCost("AVERAGE", fresh, false);
    expect(avg > 80 && avg < 160).toBe(true);
  });

  it("plusieurs exemplaires : chacun repart de zéro après le premier", () => {
    const r = pullsForCopies("BEST", { pity: 40, guaranteed: false }, 3, false);
    expect(r.pulls).toBe(40 + 80 + 80);
    expect(r.next).toEqual({ pity: 0, guaranteed: false });
  });

  it("zéro exemplaire : rien n'est dépensé et l'état ne change pas", () => {
    const start = { pity: 33, guaranteed: true };
    const r = pullsForCopies("WORST", start, 0, false);
    expect(r.pulls).toBe(0);
    expect(r.next).toEqual(start);
  });
});

describe("calendrier (heure de Paris)", () => {
  it("5 h à Paris = 4 h UTC l'hiver, 3 h UTC l'été", () => {
    expect(iso(parisToUtc({ y: 2026, m: 12, d: 10 }, 5))).toBe("2026-12-10T04:00:00.000Z");
    expect(iso(parisToUtc({ y: 2027, m: 7, d: 10 }, 5))).toBe("2027-07-10T03:00:00.000Z");
  });

  it("fenêtres d'une version en hiver", () => {
    const w = versionWindow("2026-12-10");
    expect(iso(w.start)).toBe("2026-12-10T04:00:00.000Z");
    expect(iso(w.phase1End)).toBe("2026-12-31T09:00:00.000Z");
    expect(iso(w.phase2Start)).toBe("2026-12-31T09:00:00.000Z");
    expect(iso(w.phase2End)).toBe("2027-01-20T22:00:00.000Z");
    expect(iso(w.nextStart)).toBe("2027-01-21T04:00:00.000Z");
  });

  it("le passage à l'heure d'été est géré", () => {
    const w = versionWindow("2027-03-10");
    expect(iso(w.start)).toBe("2027-03-10T04:00:00.000Z"); // CET
    expect(iso(w.phase1End)).toBe("2027-03-31T08:00:00.000Z"); // CEST
  });

  it("date civile à Paris", () => {
    expect(toParisYmd(new Date("2026-12-01T23:30:00Z"))).toEqual({ y: 2026, m: 12, d: 2 });
  });

  it("réinitialisations quotidiennes, hebdomadaires et mensuelles", () => {
    const from = new Date("2026-12-01T12:00:00Z");
    expect(dailyResets(from, new Date("2026-12-04T12:00:00Z")).length).toBe(3);
    expect(weeklyResets(from, new Date("2026-12-15T12:00:00Z")).map(iso)).toEqual([
      "2026-12-07T04:00:00.000Z",
      "2026-12-14T04:00:00.000Z",
    ]);
    expect(monthlyResets(from, new Date("2027-02-02T12:00:00Z")).map(iso)).toEqual([
      "2027-01-01T04:00:00.000Z",
      "2027-02-01T04:00:00.000Z",
    ]);
  });
});

const NOW = new Date("2026-12-01T12:00:00Z");
const NEXT_MORNING = new Date("2026-12-02T09:00:00Z"); // après le reset de 5 h

function settings(overrides: Partial<PlannerSettings> = {}): PlannerSettings {
  return {
    astrite: 0,
    lunite: 0,
    radiantTide: 0,
    forgingTide: 0,
    afterglowCoral: 0,
    characterPity: 0,
    characterGuaranteed: false,
    weaponPity: 0,
    dailyAstrite: 0,
    versionAstrite: 0,
    subscriptionEnabled: false,
    subscriptionAstrite: 90,
    convertCoralToTides: false,
    convertCoralToWaveband: false,
    scenario: "BEST" as Scenario,
    ...overrides,
  };
}

function entry(overrides: Partial<PlanEntry> = {}): PlanEntry {
  return {
    bannerId: 1,
    at: NEXT_MORNING,
    characterOwned: 0,
    characterTarget: 1,
    weaponOwned: 0,
    weaponTarget: 0,
    extraLunite: 0,
    extraRadiantTide: 0,
    extraForgingTide: 0,
    ...overrides,
  };
}

const run = (s: PlannerSettings, entries: PlanEntry[], horizon?: Date, extra = {}) =>
  simulate({
    now: NOW,
    settings: s,
    extraIncomes: [],
    versionStarts: [],
    entries,
    horizon: horizon ?? entries[entries.length - 1].at,
    ...extra,
  });

describe("simulation", () => {
  it("dépense d'abord les Tides en stock, puis l'Astrite", () => {
    const r = run(settings({ astrite: 20000, radiantTide: 10, dailyAstrite: 60 }), [entry()]);
    const e = r.entries[0];
    expect(e.characterPulls).toBe(80);
    expect(e.spent.radiantTide).toBe(10);
    expect(e.spent.astrite).toBe(70 * 160);
    expect(e.funded).toBe(true);
    expect(e.after.astrite).toBe(20000 + 60 - 11200);
    expect(e.after.radiantTide).toBe(0);
  });

  it("une bannière non financée indique ce qui manque et qu'il dépense", () => {
    const r = run(settings({ astrite: 1000, dailyAstrite: 60 }), [entry()]);
    const e = r.entries[0];
    expect(e.funded).toBe(false);
    expect(e.missingAstrite).toBe(80 * 160 - 1060);
    expect(e.missingPulls).toBe(74);
    expect(e.after.astrite).toBe(1060 - 80 * 160);
  });

  it("convertit les Coraux en Tides si l'option est cochée", () => {
    const r = run(settings({ astrite: 11200, afterglowCoral: 80, convertCoralToTides: true }), [entry()]);
    const e = r.entries[0];
    expect(e.spent.coralTides).toBe(10);
    expect(e.funded).toBe(true);
    expect(e.after.astrite).toBe(0);
    expect(e.after.coral).toBe(0);
  });

  it("sans l'option, les Coraux ne servent pas", () => {
    const r = run(settings({ astrite: 11200, afterglowCoral: 80 }), [entry()]);
    expect(r.entries[0].funded).toBe(false);
  });

  it("un doublon acheté au corail remplace un exemplaire tiré", () => {
    const withOption = run(
      settings({ afterglowCoral: 360, convertCoralToWaveband: true }),
      [entry({ characterOwned: 1, characterTarget: 2 })],
    );
    expect(withOption.entries[0].wavebandUsed).toBe(true);
    expect(withOption.entries[0].characterPulls).toBe(0);
    expect(withOption.entries[0].funded).toBe(true);

    const without = run(settings({ afterglowCoral: 360 }), [entry({ characterOwned: 1, characterTarget: 2 })]);
    expect(without.entries[0].wavebandUsed).toBe(false);
    expect(without.entries[0].characterPulls).toBe(80);
  });

  it("le corail réservé au doublon n'est pas converti en Tides", () => {
    const r = run(
      settings({ astrite: 0, afterglowCoral: 360, convertCoralToWaveband: true, convertCoralToTides: true }),
      [entry({ characterOwned: 1, characterTarget: 3 })], // il faut encore 1 tirage après le doublon
    );
    expect(r.entries[0].wavebandUsed).toBe(true);
    expect(r.entries[0].characterPulls).toBe(80);
    expect(r.entries[0].spent.coralTides).toBe(0);
    expect(r.entries[0].funded).toBe(false);
  });

  it("la pitié se transmet d'une bannière à l'autre", () => {
    const later = new Date("2026-12-20T09:00:00Z");
    const r = run(
      settings({ astrite: 100000, characterPity: 40 }),
      [entry({ bannerId: 1 }), entry({ bannerId: 2, at: later })],
    );
    expect(r.entries.map((e) => e.characterPulls)).toEqual([40, 80]);
  });

  it("une bannière sans personnage choisi ne touche pas à la pitié", () => {
    const later = new Date("2026-12-20T09:00:00Z");
    const r = run(
      settings({ astrite: 100000, characterPity: 40 }),
      [entry({ bannerId: 1, characterTarget: 0 }), entry({ bannerId: 2, at: later })],
    );
    expect(r.entries.map((e) => e.characterPulls)).toEqual([0, 40]);
  });

  it("l'arme consomme des Forging Tides, puis l'Astrite", () => {
    const r = run(
      settings({ astrite: 12800, forgingTide: 20, scenario: "WORST" }),
      [entry({ characterTarget: 0, weaponTarget: 1 })],
    );
    const e = r.entries[0];
    expect(e.weaponPulls).toBe(80);
    expect(e.spent.forgingTide).toBe(20);
    expect(e.spent.astrite).toBe(60 * 160);
    expect(e.after.forgingTide).toBe(0);
  });

  it("les achats supplémentaires sont ajoutés avant la dépense", () => {
    const r = run(settings({}), [entry({ extraLunite: 12800 })]);
    expect(r.entries[0].funded).toBe(true);
    expect(r.entries[0].after.astrite).toBe(0);
  });

  it("l'abonnement ajoute ses Astrite chaque jour", () => {
    const horizon = new Date("2026-12-04T12:00:00Z");
    const r = simulate({
      now: NOW,
      settings: settings({ dailyAstrite: 60, subscriptionEnabled: true }),
      extraIncomes: [],
      versionStarts: [],
      entries: [],
      horizon,
    });
    expect(r.points[r.points.length - 1].value).toBe(3 * 150);
  });

  it("revenus de version, revenus supplémentaires uniques et par version", () => {
    const r = simulate({
      now: NOW,
      settings: settings({ versionAstrite: 10000 }),
      extraIncomes: [
        { type: "RADIANT_TIDE", amount: 5, frequency: "PER_VERSION" },
        { type: "ASTRITE", amount: 1000, frequency: "ONCE", onceAt: new Date("2026-12-02T12:00:00Z") },
      ],
      versionStarts: [new Date("2026-12-03T04:00:00Z")],
      versionPhase2Starts: [new Date("2026-12-04T10:00:00Z")],
      entries: [],
      horizon: new Date("2026-12-04T12:00:00Z"),
    });
    // 7500 au démarrage + 2500 au début de la 2ᵉ phase : total inchangé
    expect(r.points[r.points.length - 1].value).toBe(1000 + 10000 + 5 * 160);
  });

  it("les points du graphique sont triés dans le temps", () => {
    const r = run(settings({ astrite: 20000, dailyAstrite: 60 }), [entry()], new Date("2026-12-10T12:00:00Z"));
    const times = r.points.map((p) => p.t);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });
});

// Dernière valeur du graphique à un instant donné (plusieurs points peuvent partager le même t)
const valueAt = (points: { t: number; value: number }[], isoTime: string) => {
  const t = Date.parse(isoTime);
  return [...points].reverse().find((p) => p.t <= t)!.value;
};

const incomeRun = (
  s: PlannerSettings,
  opts: Partial<Parameters<typeof simulate>[0]> = {},
) =>
  simulate({
    now: NOW,
    settings: s,
    extraIncomes: [],
    versionStarts: [],
    entries: [],
    horizon: new Date("2026-12-04T12:00:00Z"),
    ...opts,
  });

describe("revenu de version 75 / 25", () => {
  const starts = { versionStarts: [new Date("2026-12-03T04:00:00Z")], versionPhase2Starts: [new Date("2026-12-04T10:00:00Z")] };

  it("75 % au démarrage, 25 % au début de la 2ᵉ phase", () => {
    const r = incomeRun(settings({ versionAstrite: 10000 }), starts);
    expect(valueAt(r.points, "2026-12-03T05:00:00Z")).toBe(7500);
    expect(valueAt(r.points, "2026-12-04T09:59:00Z")).toBe(7500);
    expect(valueAt(r.points, "2026-12-04T10:00:00Z")).toBe(10000);
  });

  it("la somme des deux parts fait toujours versionAstrite (montant impair)", () => {
    const r = incomeRun(settings({ versionAstrite: 10001 }), starts);
    expect(r.points[r.points.length - 1].value).toBe(10001);
  });

  it("si seul le début de la 2ᵉ phase est à venir, seuls 25 % arrivent", () => {
    const r = incomeRun(settings({ versionAstrite: 10000 }), {
      versionPhase2Starts: [new Date("2026-12-04T10:00:00Z")],
    });
    expect(r.points[r.points.length - 1].value).toBe(2500);
  });

  it("un début de 2ᵉ phase après l'horizon est ignoré", () => {
    const r = incomeRun(settings({ versionAstrite: 10000 }), {
      versionPhase2Starts: [new Date("2026-12-10T10:00:00Z")],
    });
    expect(r.points[r.points.length - 1].value).toBe(0);
  });

  it("un début de 2ᵉ phase déjà passé est ignoré", () => {
    const r = incomeRun(settings({ versionAstrite: 10000 }), {
      versionPhase2Starts: [new Date("2026-11-30T10:00:00Z")],
    });
    expect(r.points[r.points.length - 1].value).toBe(0);
  });

  it("les 25 % tombent avant la dépense de fin de bannière (même heure)", () => {
    // fin de la bannière de la 1ʳᵉ moitié = début de la 2ᵉ moitié, à 10 h
    const at = new Date("2026-12-04T10:00:00Z");
    const r = run(settings({ versionAstrite: 51200 }), [entry({ at })], at, {
      versionPhase2Starts: [at], // 25 % = 12 800 = 80 tirages
    });
    expect(r.entries[0].funded).toBe(true);
    expect(r.entries[0].after.astrite).toBe(0);
  });
});

describe("revenus récurrents et abonnement", () => {
  it("revenu supplémentaire quotidien", () => {
    const r = incomeRun(settings(), {
      extraIncomes: [{ type: "ASTRITE", amount: 10, frequency: "DAILY" }],
    });
    expect(r.points[r.points.length - 1].value).toBe(3 * 10);
  });

  it("revenu supplémentaire hebdomadaire (chaque lundi)", () => {
    const r = incomeRun(settings(), {
      extraIncomes: [{ type: "ASTRITE", amount: 100, frequency: "WEEKLY" }],
      horizon: new Date("2026-12-15T12:00:00Z"), // lundis 7 et 14
    });
    expect(r.points[r.points.length - 1].value).toBe(200);
  });

  it("revenu supplémentaire mensuel (le 1er)", () => {
    const r = incomeRun(settings(), {
      extraIncomes: [{ type: "FORGING_TIDE", amount: 2, frequency: "MONTHLY" }],
      horizon: new Date("2027-02-02T12:00:00Z"), // 1er janvier et 1er février
    });
    expect(r.points[r.points.length - 1].value).toBe(2 * 2 * 160);
  });

  it("un revenu « une fois » hors de la période est ignoré", () => {
    const r = incomeRun(settings(), {
      extraIncomes: [
        { type: "ASTRITE", amount: 500, frequency: "ONCE", onceAt: new Date("2026-11-20T04:00:00Z") },
        { type: "ASTRITE", amount: 500, frequency: "ONCE", onceAt: new Date("2027-01-20T04:00:00Z") },
        { type: "ASTRITE", amount: 500, frequency: "ONCE", onceAt: null },
      ],
    });
    expect(r.points[r.points.length - 1].value).toBe(0);
  });

  it("l'abonnement donne 300 Lunite tous les 30 jours", () => {
    const r = incomeRun(settings({ subscriptionEnabled: true, subscriptionAstrite: 0 }), {
      horizon: new Date("2027-01-01T00:00:00Z"), // 31 jours : un seul achat (jour 30)
    });
    expect(r.points[r.points.length - 1].value).toBe(300);
  });

  it("l'abonnement désactivé ne rapporte rien", () => {
    const r = incomeRun(settings({ subscriptionAstrite: 90 }));
    expect(r.points[r.points.length - 1].value).toBe(0);
  });
});

describe("equivalent", () => {
  const res = { astrite: 100, radiantTide: 2, forgingTide: 1, coral: 17 };

  it("compte les Tides à 160 Astrite", () => {
    expect(equivalent(res, false)).toBe(100 + 3 * 160);
  });

  it("compte les Coraux convertibles (8 pour 1, arrondi inférieur)", () => {
    expect(equivalent(res, true)).toBe(100 + (3 + 2) * 160);
  });
});
