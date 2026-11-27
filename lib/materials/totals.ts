import {
  ASCENSION_TIERS,
  WEAPON_COLORS,
  type AscensionCounts,
  type MaterialTotals,
  type WeaponAscensionCounts,
} from "./types";

export const emptyAscensionCounts = (): AscensionCounts => ({
  lf: 0,
  mf: 0,
  hf: 0,
  ff: 0,
});

export const emptyWeaponAscensionCounts = (): WeaponAscensionCounts => ({
  green: 0,
  blue: 0,
  purple: 0,
  yellow: 0,
});

export function emptyTotals(): MaterialTotals {
  return {
    ressource: {},
    ascension: {},
    weaponAscension: {},
    resonatorAscension: {},
    skillUpgrade: {},
  };
}

/** Ajoute une quantité (ignorée si l'id est absent ou la quantité <= 0). */
export function addQuantity(
  record: Record<number, number>,
  id: number | null,
  qty: number,
): void {
  if (id == null || qty <= 0) return;
  record[id] = (record[id] ?? 0) + qty;
}

/** Ajoute une quantité à un compteur à clés (paliers ou couleurs). */
export function addCount<K extends string>(
  record: Record<number, Record<K, number>>,
  id: number | null,
  key: K,
  qty: number,
  empty: () => Record<K, number>,
): void {
  if (id == null || qty <= 0) return;
  const entry = (record[id] ??= empty());
  entry[key] += qty;
}

/** Additionne plusieurs totaux (par exemple tous les personnages actifs d'un joueur). */
export function mergeTotals(...list: MaterialTotals[]): MaterialTotals {
  const result = emptyTotals();
  for (const totals of list) {
    sumQuantities(result.ressource, totals.ressource);
    sumQuantities(result.resonatorAscension, totals.resonatorAscension);
    sumQuantities(result.skillUpgrade, totals.skillUpgrade);
    sumCounts(result.ascension, totals.ascension, ASCENSION_TIERS, emptyAscensionCounts);
    sumCounts(
      result.weaponAscension,
      totals.weaponAscension,
      WEAPON_COLORS,
      emptyWeaponAscensionCounts,
    );
  }
  return result;
}

function sumQuantities(
  target: Record<number, number>,
  source: Record<number, number>,
): void {
  for (const [id, qty] of Object.entries(source)) {
    target[Number(id)] = (target[Number(id)] ?? 0) + qty;
  }
}

function sumCounts<K extends string>(
  target: Record<number, Record<K, number>>,
  source: Record<number, Record<K, number>>,
  keys: readonly K[],
  empty: () => Record<K, number>,
): void {
  for (const [id, counts] of Object.entries(source)) {
    const entry = (target[Number(id)] ??= empty());
    for (const key of keys) entry[key] += counts[key];
  }
}
