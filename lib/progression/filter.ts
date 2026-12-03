import type { FilterState } from "@/components/progression/filter-bar";
import type { PlanCard } from "./types";

const matches = (selected: string[], value: string | null) =>
  selected.length === 0 || (value !== null && selected.includes(value));

export function applyFilters(cards: PlanCard[], f: FilterState): PlanCard[] {
  const filtered = cards.filter(
    (c) =>
      // Une arme n'a pas d'élément : ce critère ne la concerne pas.
      (c.element === null || matches(f.elements, c.element)) &&
      matches(f.weaponTypes, c.weaponType) &&
      (f.rarities.length === 0 || f.rarities.includes(c.rarity)),
  );

  switch (f.sort) {
    case "release_asc":
      return filtered.sort((a, b) => a.releaseDate - b.releaseDate);
    case "release_desc":
      return filtered.sort((a, b) => b.releaseDate - a.releaseDate);
    case "name_asc":
      return filtered.sort((a, b) => a.name.localeCompare(b.name, "fr"));
    case "name_desc":
      return filtered.sort((a, b) => b.name.localeCompare(a.name, "fr"));
    case "custom":
    default:
      return filtered; // ordre du serveur, en attendant l'ordre personnalisé
  }
}