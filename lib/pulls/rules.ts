/**
 * Règles de tirage de Wuthering Waves utilisées par le planificateur.
 * Toutes les constantes sont regroupées ici pour être ajustées facilement.
 */

export type Scenario = "BEST" | "AVERAGE" | "WORST";

export const VERSION_INCOME_FIRST_SHARE = 0.75; // part du revenu de version reçue au démarrage ; le reste arrive au début de la 2ᵉ phase

export const TIDE_COST = 160; // Astrite pour 1 Tide (Radiant ou Forging)
export const CORAL_PER_TIDE = 8; // Afterglow Coral pour 1 Tide
export const WAVEBAND_COST = 360; // Coraux pour un doublon de personnage (1 maximum par personnage)
export const SUBSCRIPTION_LUNITE = 300; // Lunite reçues à chaque achat de l'abonnement (1 Lunite = 1 Astrite)
export const SUBSCRIPTION_DAYS = 30;

export const HARD_PITY = 80; // un 5★ est garanti au plus tard au 80e tirage
export const BASE_RATE = 0.008; // taux de base d'un 5★
export const SOFT_PITY_START = 65; // dernier tirage au taux de base : ensuite le taux monte jusqu'à 100 % au 80e

export const MAX_CHARACTER_COPIES = 7; // S0 à S6
export const MAX_WEAPON_COPIES = 5; // R1 à R5

export interface PityState {
  /** Tirages effectués depuis le dernier 5★ (0 à 79). */
  pity: number;
  /** Le prochain 5★ est-il garanti « à l'affiche » (50/50 perdu) ? */
  guaranteed: boolean;
}

/** État après avoir obtenu l'exemplaire visé : compteur à 0, 50/50 de nouveau en jeu. */
export const FRESH_STATE: PityState = { pity: 0, guaranteed: false };

/** Probabilité d'obtenir un 5★ au n-ième tirage depuis le dernier 5★. */
export function hazard(pull: number): number {
  if (pull >= HARD_PITY) return 1;
  if (pull <= SOFT_PITY_START) return BASE_RATE;
  const progress = (pull - SOFT_PITY_START) / (HARD_PITY - SOFT_PITY_START);
  return BASE_RATE + progress * (1 - BASE_RATE);
}

const expectedCache = new Map<number, number>();

/** Nombre moyen de tirages avant le prochain 5★, sachant `pity` tirages déjà faits sans 5★. */
export function expectedPullsToFiveStar(pity: number): number {
  const start = Math.min(HARD_PITY - 1, Math.max(0, Math.floor(pity)));
  const cached = expectedCache.get(start);
  if (cached !== undefined) return cached;

  let survive = 1;
  let expected = 0;
  for (let n = start + 1; n <= HARD_PITY; n++) {
    const p = hazard(n);
    expected += (n - start) * survive * p;
    survive *= 1 - p;
  }
  expectedCache.set(start, expected);
  return expected;
}

/** Tirages nécessaires pour UN exemplaire, selon le scénario. Les armes sont toujours garanties. */
export function copyCost(scenario: Scenario, state: PityState, weapon: boolean): number {
  const pity = Math.min(HARD_PITY - 1, Math.max(0, Math.floor(state.pity)));
  const untilHardPity = HARD_PITY - pity;
  const guaranteed = weapon || state.guaranteed;

  switch (scenario) {
    case "BEST":
      return untilHardPity;
    case "WORST":
      return guaranteed ? untilHardPity : untilHardPity + HARD_PITY;
    case "AVERAGE": {
      const first = expectedPullsToFiveStar(pity);
      return guaranteed ? first : first + 0.5 * expectedPullsToFiveStar(0);
    }
  }
}

/** Tirages pour plusieurs exemplaires à la suite ; chaque exemplaire repart d'une pitié à 0. */
export function pullsForCopies(
  scenario: Scenario,
  start: PityState,
  copies: number,
  weapon: boolean,
): { pulls: number; next: PityState } {
  let state = start;
  let total = 0;
  for (let i = 0; i < copies; i++) {
    total += copyCost(scenario, state, weapon);
    state = FRESH_STATE;
  }
  return { pulls: Math.max(0, Math.ceil(total - 1e-9)), next: copies > 0 ? FRESH_STATE : start };
}