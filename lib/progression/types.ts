import type { CharacterProgress } from "@/lib/materials/types";

export type Tier = "default" | "lv0" | "lv1" | "lv2" | "lv3";

export type InventoryKind =
  | "ressource"
  | "ascension"
  | "weaponAscension"
  | "resonatorAscension"
  | "skillUpgrade";

/** Une pastille « possédé / nécessaire ». */
export interface Chip {
  key: string;
  kind: InventoryKind;
  id: number;
  tier: Tier;
  name: string;
  image: string;
  own: number;
  need: number;
  /** Quantité à crafter à partir du palier inférieur (0 = pas de badge). */
  toCraft: number;
}

export interface InventoryEntry {
  field: string;
  name: string;
  image: string;
  own: number;
}

/** Ce que modifie la fenêtre d'inventaire : un matériau (ou une famille de 4 paliers). */
export interface InventoryTarget {
  kind: InventoryKind;
  id: number;
  entries: InventoryEntry[];
}

export interface PlanCard {
  id: number;
  name: string;
  image: string;
  active: boolean;
  rarity: number;
  element: string | null;
  weaponType: string | null;
  releaseDate: number;
  icons: { name: string; image: string }[];
  chips: Chip[];
  details: [label: string, value: string][];
}

export interface CharacterSetup {
  id: number;
  name: string;
  image: string;
  mainForteImage: string | null;
  minorForteImage: string | null;
  inherentSkill1: string;
  inherentSkill2: string;
  /** null = personnage pas encore ajouté. */
  progress: CharacterProgress | null;
}

export interface WeaponLevels {
  minLevel: number;
  maxLevel: number;
}

export interface WeaponSetup {
  id: number;
  name: string;
  image: string;
  progress: WeaponLevels | null;
}

export interface ProgressionData {
  summaries: {
    ressources: Chip[];
    ascensions: Chip[];
    weaponAscensions: Chip[];
    resonatorAscensions: Chip[];
    skillUpgrades: Chip[];
  };
  characters: PlanCard[];
  weapons: PlanCard[];
  /** Clé `${kind}:${id}`. */
  inventory: Record<string, InventoryTarget>;
  characterSetups: CharacterSetup[];
  weaponSetups: WeaponSetup[];
  /** Listes affichées dans la barre de filtres. */
  filters: {
    elements: { id: number; name: string; image: string }[];
    weaponTypes: { id: number; name: string; image: string }[];
  };
}