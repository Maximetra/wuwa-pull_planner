export const ASCENSION_TIERS = ["lf", "mf", "hf", "ff"] as const;
export const WEAPON_COLORS = ["green", "blue", "purple", "yellow"] as const;

export type AscensionTier = (typeof ASCENSION_TIERS)[number];
export type WeaponColor = (typeof WEAPON_COLORS)[number];

export type AscensionCounts = Record<AscensionTier, number>;
export type WeaponAscensionCounts = Record<WeaponColor, number>;

/**
 * Matériaux nécessaires, regroupés par id du catalogue.
 * Équivalent du dictionnaire `totals` renvoyé par get_needed_materials() sous Django.
 */
export interface MaterialTotals {
  ressource: Record<number, number>;
  ascension: Record<number, AscensionCounts>;
  weaponAscension: Record<number, WeaponAscensionCounts>;
  resonatorAscension: Record<number, number>;
  skillUpgrade: Record<number, number>;
}

/**
 * Coût d'une étape. Clés : paliers d'ascension (lf, mf, hf, ff),
 * couleurs d'ascension d'arme (green, blue, purple, yellow),
 * ra = resonator ascension, res = ressource, su = skill upgrade.
 */
export type MaterialCost = Partial<
  Record<AscensionTier | WeaponColor | "ra" | "res" | "su", number>
>;

/**
 * Progression d'un personnage (ligne UserCharacter).
 * min* = niveau actuel, max* = niveau visé.
 */
export interface CharacterProgress {
  minLevel: number;
  maxLevel: number;
  minNormalAttackLevel: number;
  maxNormalAttackLevel: number;
  minResonanceSkillLevel: number;
  maxResonanceSkillLevel: number;
  minResonanceLiberationLevel: number;
  maxResonanceLiberationLevel: number;
  minForteCircuitLevel: number;
  maxForteCircuitLevel: number;
  minIntroSkillLevel: number;
  maxIntroSkillLevel: number;
  firstTierTrace1: boolean;
  firstTierTrace2: boolean;
  firstTierTrace3: boolean;
  firstTierTrace4: boolean;
  secondTierTrace1: boolean;
  secondTierTrace2: boolean;
  secondTierTrace3: boolean;
  secondTierTrace4: boolean;
  firstInherentSkill: boolean;
  secondInherentSkill: boolean;
}

/** Ids du catalogue liés au personnage (ligne Character). */
export interface CharacterMaterialIds {
  ressourceId: number | null;
  ascensionId: number | null;
  weaponAscensionId: number | null;
  resonatorAscensionId: number | null;
  skillUpgradeId: number | null;
}

/** Progression d'une arme (ligne UserWeapon). */
export interface WeaponProgress {
  minLevel: number;
  maxLevel: number;
  active: boolean;
}

/** Ids du catalogue liés à l'arme (ligne Weapon). */
export interface WeaponMaterialIds {
  ascensionId: number | null;
  weaponAscensionId: number | null;
}
