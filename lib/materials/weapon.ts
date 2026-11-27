import { WEAPON_LEVEL_STEPS } from "./constants";
import {
  emptyAscensionCounts,
  emptyTotals,
  emptyWeaponAscensionCounts,
} from "./totals";
import {
  ASCENSION_TIERS,
  WEAPON_COLORS,
  type AscensionCounts,
  type MaterialTotals,
  type WeaponAscensionCounts,
  type WeaponMaterialIds,
  type WeaponProgress,
} from "./types";

/**
 * Matériaux nécessaires pour amener une arme de son niveau actuel à son niveau visé.
 * Port de UserWeapon.get_needed_materials().
 *
 * Comme sous Django, une arme inactive (ou sans progression) renvoie des compteurs à zéro.
 * Différence : si l'arme n'a pas d'ascension liée dans le catalogue, l'entrée est omise
 * (Django aurait créé une clé `None`).
 */
export function getWeaponNeededMaterials(
  progress: WeaponProgress,
  weapon: WeaponMaterialIds,
): MaterialTotals {
  const totals = emptyTotals();

  let ascension: AscensionCounts | null = null;
  if (weapon.ascensionId != null) {
    ascension = emptyAscensionCounts();
    totals.ascension[weapon.ascensionId] = ascension;
  }

  let weaponAscension: WeaponAscensionCounts | null = null;
  if (weapon.weaponAscensionId != null) {
    weaponAscension = emptyWeaponAscensionCounts();
    totals.weaponAscension[weapon.weaponAscensionId] = weaponAscension;
  }

  if (!progress.active || progress.minLevel >= progress.maxLevel) return totals;

  // On paie le palier si min < palier <= max
  for (const [stepLevel, cost] of WEAPON_LEVEL_STEPS) {
    if (stepLevel > progress.minLevel && stepLevel <= progress.maxLevel) {
      if (ascension) {
        for (const tier of ASCENSION_TIERS) ascension[tier] += cost[tier] ?? 0;
      }
      if (weaponAscension) {
        for (const color of WEAPON_COLORS) weaponAscension[color] += cost[color] ?? 0;
      }
    }
  }

  return totals;
}
