"use client";

import { useState, type ReactNode } from "react";
import { Collapsible } from "./collapsible";

export type SortKey = "release_asc" | "release_desc" | "name_asc" | "name_desc" | "custom";

export interface FilterState {
  sort: SortKey;
  /** Noms des éléments cochés. */
  elements: string[];
  /** Noms des types d'arme cochés. */
  weaponTypes: string[];
  /** Raretés cochées (5, 4). */
  rarities: number[];
}

export const DEFAULT_FILTERS: FilterState = {
  sort: "release_desc",
  elements: [],
  weaponTypes: [],
  rarities: [],
};

export interface FilterOption {
  id: number;
  name: string;
  image: string;
}

const toggle = <T,>(list: T[], value: T): T[] =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

function Pill({
  checked,
  onChange,
  title,
  children,
}: {
  checked: boolean;
  onChange: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <label
      title={title}
      className={`flex h-8 cursor-pointer items-center justify-center rounded-full px-1.5 transition-colors hover:bg-white/20 ${
        checked ? "bg-black/15 shadow-[inset_0_0_0_1px_#ff00007c]" : "bg-[#232323]"
      }`}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-1 md:flex-row md:items-center md:gap-3">
      <h3 className="w-16 shrink-0 text-[13px] font-normal text-white/80">{title}</h3>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </div>
  );
}

/**
 * Barre « Filtrer / Trier ».
 * Pour l'instant elle ne fait que mémoriser les choix : le filtrage et le tri des cartes
 * restent à brancher dans ProgressionView (le `value` est déjà disponible là-bas).
 */
export function FilterBar({
  elements,
  weaponTypes,
  value,
  onChange,
}: {
  elements: FilterOption[];
  weaponTypes: FilterOption[];
  value: FilterState;
  onChange: (value: FilterState) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 py-2"
        >
          <img src="/img/filter.png" alt="" className="size-5 object-contain" />
          <span>Filtrer</span>
        </button>

        <div className="flex-1" />

        <label className="flex items-center gap-1.5 text-sm text-white/80">
          <span>Trier</span>
          <select
            value={value.sort}
            onChange={(e) => onChange({ ...value, sort: e.target.value as SortKey })}
            className="rounded bg-[#232323] px-2 py-1.5 text-[#ffffffeb]"
          >
            <option value="release_asc">Sortie ↑</option>
            <option value="release_desc">Sortie ↓</option>
            <option value="name_asc">Nom ↑</option>
            <option value="name_desc">Nom ↓</option>
            <option value="custom">Personnalisé</option>
          </select>
          {value.sort === "custom" && (
            <button
              type="button"
              title="Ordre personnalisé"
              aria-label="Ordre personnalisé"
              className="rounded p-1.5 leading-[0] hover:bg-white/10"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <circle cx="10" cy="6" r="2" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <circle cx="14" cy="12" r="2" />
                <line x1="4" y1="18" x2="20" y2="18" />
                <circle cx="8" cy="18" r="2" />
              </svg>
            </button>
          )}
        </label>

        <button
          type="button"
          title="Réinitialiser"
          aria-label="Réinitialiser les filtres"
          onClick={() => onChange(DEFAULT_FILTERS)}
          className="flex items-center p-1"
        >
          <img src="/img/reset.png" alt="" className="h-6 object-contain" />
        </button>
      </div>

      {open && (
        <Collapsible open={open} className="flex flex-col gap-2 pt-3">
          <Group title="Élément">
            {elements.map((el) => (
              <Pill
                key={el.id}
                title={el.name}
                checked={value.elements.includes(el.name)}
                onChange={() => onChange({ ...value, elements: toggle(value.elements, el.name) })}
              >
                <img src={el.image} alt={el.name} className="size-[30px] object-contain" />
              </Pill>
            ))}
          </Group>

          <Group title="Rôle">
            {weaponTypes.map((wt) => (
              <Pill
                key={wt.id}
                title={wt.name}
                checked={value.weaponTypes.includes(wt.name)}
                onChange={() =>
                  onChange({ ...value, weaponTypes: toggle(value.weaponTypes, wt.name) })
                }
              >
                <img src={wt.image} alt={wt.name} className="size-[30px] object-contain" />
              </Pill>
            ))}
          </Group>

          <Group title="Rareté">
            {[5, 4].map((rarity) => (
              <Pill
                key={rarity}
                title={`${rarity} étoiles`}
                checked={value.rarities.includes(rarity)}
                onChange={() => onChange({ ...value, rarities: toggle(value.rarities, rarity) })}
              >
                <span className="flex gap-0.5 px-2">
                  {Array.from({ length: rarity }, (_, i) => (
                    <img
                      key={i}
                      src={`/img/star${rarity}.png`}
                      alt=""
                      className="size-3 object-contain"
                    />
                  ))}
                </span>
              </Pill>
            ))}
          </Group>
        </Collapsible>
      )}
    </div>
  );
}