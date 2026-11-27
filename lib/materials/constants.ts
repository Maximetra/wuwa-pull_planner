import type { MaterialCost } from "./types";

type Step = readonly [level: number, cost: MaterialCost];

/** Ascension d'un personnage : coût pour passer le palier de niveau. */
export const CHARACTER_STEPS: readonly Step[] = [
  [20, { lf: 4 }],
  [40, { mf: 4, ra: 3, res: 4 }],
  [60, { mf: 8, hf: 12, ra: 27, res: 36 }],
  [80, { ff: 4, ra: 16, res: 20 }],
];

/** Montée d'une compétence : coût pour atteindre ce niveau (2 à 10). */
export const SKILL_STEPS: readonly Step[] = [
  [2, { lf: 2, green: 2 }],
  [3, { lf: 3, green: 3 }],
  [4, { mf: 2, blue: 2 }],
  [5, { mf: 3, blue: 3 }],
  [6, { hf: 2, purple: 3 }],
  [7, { hf: 3, purple: 5, su: 1 }],
  [8, { ff: 2, yellow: 2, su: 1 }],
  [9, { ff: 3, yellow: 3, su: 1 }],
  [10, { ff: 4, yellow: 6, su: 1 }],
];

/** Coût de chaque « trace » débloquée (4 par palier). */
export const FIRST_TIER_TRACE_COST: MaterialCost = { hf: 3, purple: 3 };
export const SECOND_TIER_TRACE_COST: MaterialCost = { ff: 3, yellow: 3, su: 1 };

/** Coût des deux compétences inhérentes. */
export const FIRST_INHERENT_SKILL_COST: MaterialCost = { mf: 3, blue: 3, su: 1 };
export const SECOND_INHERENT_SKILL_COST: MaterialCost = { hf: 3, purple: 3, su: 1 };

/** Ascension d'une arme : coût pour passer le palier de niveau. */
export const WEAPON_LEVEL_STEPS: readonly Step[] = [
  [20, { lf: 6 }],
  [40, { mf: 6, green: 6 }],
  [50, { hf: 4, blue: 8 }],
  [60, { hf: 6, purple: 6 }],
  [70, { ff: 4, yellow: 8 }],
  [80, { ff: 8, yellow: 12 }],
];
