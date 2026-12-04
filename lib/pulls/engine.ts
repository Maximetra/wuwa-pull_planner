import {
  CORAL_PER_TIDE,
  SUBSCRIPTION_DAYS,
  SUBSCRIPTION_LUNITE,
  TIDE_COST,
  VERSION_INCOME_FIRST_SHARE,
  WAVEBAND_COST,
  pullsForCopies,
  type PityState,
  type Scenario,
} from "./rules";
import { dailyResets, monthlyResets, weeklyResets } from "./schedule";

export type ExtraIncomeType = "ASTRITE" | "RADIANT_TIDE" | "FORGING_TIDE" | "LUNITE";
export type ExtraIncomeFrequency = "DAILY" | "WEEKLY" | "MONTHLY" | "PER_VERSION" | "ONCE";

export interface ExtraIncome {
  type: ExtraIncomeType;
  amount: number;
  frequency: ExtraIncomeFrequency;
  /** Pour la fréquence « une fois ». */
  onceAt?: Date | null;
}

export interface PlannerSettings {
  astrite: number;
  lunite: number;
  radiantTide: number;
  forgingTide: number;
  afterglowCoral: number;
  characterPity: number;
  characterGuaranteed: boolean;
  weaponPity: number;
  dailyAstrite: number;
  versionAstrite: number;
  subscriptionEnabled: boolean;
  subscriptionAstrite: number;
  convertCoralToTides: boolean;
  convertCoralToWaveband: boolean;
  scenario: Scenario;
}

/** Un tirage prévu : une bannière (personnage + arme) à laquelle le joueur participe. */
export interface PlanEntry {
  bannerId: number;
  /** Moment de la dépense : la fin de la bannière. */
  at: Date;
  characterOwned: number;
  characterTarget: number;
  weaponOwned: number;
  weaponTarget: number;
  extraLunite: number;
  extraRadiantTide: number;
  extraForgingTide: number;
}

export interface SimulationInput {
  now: Date;
  settings: PlannerSettings;
  extraIncomes: ExtraIncome[];
  /** Démarrages de version (pour le revenu de version). */
  versionStarts: Date[];
  /** Débuts de seconde phase (reçoivent le reste du revenu de version). */
  versionPhase2Starts?: Date[];
  entries: PlanEntry[];
  /** Fin de la simulation (en général la fin de la dernière bannière affichée). */
  horizon: Date;
}

export interface Resources {
  astrite: number;
  radiantTide: number;
  forgingTide: number;
  coral: number;
}

export interface EntryResult {
  bannerId: number;
  at: Date;
  characterCopies: number;
  weaponCopies: number;
  characterPulls: number;
  weaponPulls: number;
  wavebandUsed: boolean;
  /** Ressources juste avant la dépense (revenus et achats supplémentaires inclus). */
  before: Resources;
  /** Répartition de la dépense. */
  spent: { radiantTide: number; forgingTide: number; coralTides: number; astrite: number };
  funded: boolean;
  /** Astrite manquants (0 si financé) et équivalent en tirages. */
  missingAstrite: number;
  missingPulls: number;
  after: Resources;
}

export interface GraphPoint {
  t: number;
  value: number;
}

export interface Simulation {
  points: GraphPoint[];
  entries: EntryResult[];
}

/** Valeur totale en Astrite équivalent (Tides × 160, Coraux convertibles comptés si l'option est cochée). */
export function equivalent(r: Resources, convertCoral: boolean): number {
  const coralTides = convertCoral ? Math.floor(r.coral / CORAL_PER_TIDE) : 0;
  return r.astrite + (r.radiantTide + r.forgingTide + coralTides) * TIDE_COST;
}

interface Event {
  time: number;
  /** 0 = revenu, 1 = dépense : à heure égale, les revenus passent d'abord. */
  order: number;
  run: () => void;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function simulate(input: SimulationInput): Simulation {
  const { now, settings, extraIncomes, versionStarts, horizon } = input;
  const versionPhase2Starts = input.versionPhase2Starts ?? [];
  const entries = [...input.entries].sort((a, b) => a.at.getTime() - b.at.getTime());
  const convertCoral = settings.convertCoralToTides;

  // Doublons achetés au corail : leurs Coraux sont réservés avant toute conversion en Tides.
  let coralPool = settings.afterglowCoral;
  const wavebandFor = new Set<number>();
  if (settings.convertCoralToWaveband) {
    for (const e of entries) {
      const need = Math.max(0, e.characterTarget - e.characterOwned);
      if (e.characterTarget >= 2 && need >= 1 && coralPool >= WAVEBAND_COST) {
        wavebandFor.add(e.bannerId);
        coralPool -= WAVEBAND_COST;
      }
    }
  }

  const s: Resources = {
    astrite: settings.astrite + settings.lunite,
    radiantTide: settings.radiantTide,
    forgingTide: settings.forgingTide,
    coral: coralPool,
  };
  let characterState: PityState = {
    pity: settings.characterPity,
    guaranteed: settings.characterGuaranteed,
  };
  let weaponState: PityState = { pity: settings.weaponPity, guaranteed: true };

  const points: GraphPoint[] = [{ t: now.getTime(), value: equivalent(s, convertCoral) }];
  const results: EntryResult[] = [];
  const events: Event[] = [];

  const snapshot = (t: number) => points.push({ t, value: equivalent(s, convertCoral) });

  const credit = (type: ExtraIncomeType, amount: number) => {
    if (type === "ASTRITE" || type === "LUNITE") s.astrite += amount;
    else if (type === "RADIANT_TIDE") s.radiantTide += amount;
    else s.forgingTide += amount;
  };

  const incomeEvent = (at: Date, run: () => void) =>
    events.push({ time: at.getTime(), order: 0, run: () => { run(); snapshot(at.getTime()); } });

  const extras = (frequency: ExtraIncomeFrequency) => extraIncomes.filter((x) => x.frequency === frequency);

  // ── Revenus ──────────────────────────────────────────────────────────
  const perDay = settings.dailyAstrite + (settings.subscriptionEnabled ? settings.subscriptionAstrite : 0);
  for (const at of dailyResets(now, horizon)) {
    incomeEvent(at, () => {
      s.astrite += perDay;
      for (const x of extras("DAILY")) credit(x.type, x.amount);
    });
  }
  for (const at of weeklyResets(now, horizon)) {
    incomeEvent(at, () => extras("WEEKLY").forEach((x) => credit(x.type, x.amount)));
  }
  for (const at of monthlyResets(now, horizon)) {
    incomeEvent(at, () => extras("MONTHLY").forEach((x) => credit(x.type, x.amount)));
  }

  const firstShare = Math.round(settings.versionAstrite * VERSION_INCOME_FIRST_SHARE);
  const secondShare = settings.versionAstrite - firstShare; // la somme fait toujours versionAstrite

  for (const at of versionStarts) {
    if (at <= now || at > horizon) continue;
    incomeEvent(at, () => {
      s.astrite += firstShare;
      extras("PER_VERSION").forEach((x) => credit(x.type, x.amount));
    });
  }
  for (const at of versionPhase2Starts) {
    if (at <= now || at > horizon) continue;
    incomeEvent(at, () => {
      s.astrite += secondShare;
    });
  }
  for (const x of extras("ONCE")) {
    if (x.onceAt && x.onceAt > now && x.onceAt <= horizon) {
      incomeEvent(x.onceAt, () => credit(x.type, x.amount));
    }
  }
  if (settings.subscriptionEnabled) {
    for (let k = 1; ; k++) {
      const at = new Date(now.getTime() + k * SUBSCRIPTION_DAYS * DAY_MS);
      if (at > horizon) break;
      incomeEvent(at, () => { s.astrite += SUBSCRIPTION_LUNITE; });
    }
  }

  // ── Dépenses ─────────────────────────────────────────────────────────
  for (const e of entries) {
    events.push({
      time: e.at.getTime(),
      order: 1,
      run: () => {
        s.astrite += e.extraLunite;
        s.radiantTide += e.extraRadiantTide;
        s.forgingTide += e.extraForgingTide;
        snapshot(e.at.getTime());
        const before = { ...s };

        const need = Math.max(0, e.characterTarget - e.characterOwned);
        const wavebandUsed = wavebandFor.has(e.bannerId);
        const characterCopies = Math.max(0, need - (wavebandUsed ? 1 : 0));
        const weaponCopies = Math.max(0, e.weaponTarget - e.weaponOwned);
        const character = pullsForCopies(settings.scenario, characterState, characterCopies, false);
        const weapon = pullsForCopies(settings.scenario, weaponState, weaponCopies, true);

        // Financement : Tides en stock, puis Coraux (si l'option est cochée), puis Astrite.
        const radiantUsed = Math.min(s.radiantTide, character.pulls);
        const forgingUsed = Math.min(s.forgingTide, weapon.pulls);
        let restCharacter = character.pulls - radiantUsed;
        let restWeapon = weapon.pulls - forgingUsed;

        let coralTides = 0;
        if (convertCoral) {
          coralTides = Math.min(Math.floor(s.coral / CORAL_PER_TIDE), restCharacter + restWeapon);
          const toCharacter = Math.min(coralTides, restCharacter);
          restCharacter -= toCharacter;
          restWeapon -= coralTides - toCharacter;
        }

        const astriteNeeded = (restCharacter + restWeapon) * TIDE_COST;
        const missingAstrite = Math.max(0, astriteNeeded - s.astrite); // calculé AVANT la dépense
        const funded = missingAstrite === 0;

        // On dépense toujours : si les ressources manquent, l'Astrite passe sous 0 (dette).
        s.radiantTide -= radiantUsed;
        s.forgingTide -= forgingUsed;
        s.coral -= coralTides * CORAL_PER_TIDE;
        s.astrite -= astriteNeeded;
        if (characterCopies > 0) characterState = character.next;
        if (weaponCopies > 0) weaponState = weapon.next;
        results.push({
          bannerId: e.bannerId,
          at: e.at,
          characterCopies,
          weaponCopies,
          characterPulls: character.pulls,
          weaponPulls: weapon.pulls,
          wavebandUsed,
          before,
          spent: {
            radiantTide: radiantUsed,
            forgingTide: forgingUsed,
            coralTides,
            astrite: astriteNeeded,
          },
          funded,
          missingAstrite,
          missingPulls: Math.ceil(missingAstrite / TIDE_COST),
          after: { ...s },
        });
        snapshot(e.at.getTime());
      },
    });
  }

  events.sort((a, b) => a.time - b.time || a.order - b.order);
  for (const event of events) event.run();

  return { points, entries: results };
}
