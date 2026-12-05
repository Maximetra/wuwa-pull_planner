"use client";

import { useEffect, useState } from "react";
import type { Chip, PlanCard as PlanCardData } from "@/lib/progression/types";
import { MaterialChip } from "./material-chip";
import { Collapsible } from "./collapsible";

/** Carte d'un personnage ou d'une arme suivi(e), avec ses besoins en matériaux. */
export function PlanCard({
  card,
  onChipClick,
  onToggleActive,
  onEdit,
  onRemove,
}: {
  card: PlanCardData;
  onChipClick: (chip: Chip) => void;
  onToggleActive: (active: boolean) => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const stars = Math.min(5, Math.max(1, card.rarity));
  const [showDetails, setShowDetails] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Un clic n'importe où ferme le menu
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuOpen]);

  return (
    <div className="relative rounded-xl border-b-[3px] border-b-red-900 bg-[#232323] p-4 pb-5">
      <div className="relative mb-4 flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <img src={card.image} alt={card.name} className="size-[38px] rounded-full object-cover" />
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-sm font-bold leading-none">
              {card.name}
              <input
                type="checkbox"
                checked={card.active}
                onChange={(e) => onToggleActive(e.target.checked)}
                title="Inclure dans le résumé des matériaux"
                aria-label="Inclure dans le résumé des matériaux"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {card.icons.map((icon) => (
                <img
                  key={icon.name}
                  src={icon.image}
                  alt={icon.name}
                  title={icon.name}
                  className="size-4 object-contain"
                />
              ))}
              <span className="flex items-center gap-0.5" title={`${stars} étoiles`}>
                {Array.from({ length: stars }, (_, i) => (
                  <img key={i} src={`/img/star${stars}.png`} alt="" className="size-3.5 object-contain" />
                ))}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            className="rounded border border-white/20 px-2 py-1 text-[11px]"
          >
            Détails
          </button>
          <button
            type="button"
            aria-label="Menu"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            className="px-1 text-lg leading-none"
          >
            ⋮
          </button>
        </div>

        {menuOpen && (
          <div className="absolute right-2 top-9 z-10 flex min-w-28 flex-col rounded-lg border border-white/15 bg-black/90">
            <button type="button" className="px-3 py-2 text-left hover:bg-white/10" onClick={onEdit}>
              Modifier
            </button>
            <button
              type="button"
              className="px-3 py-2 text-left text-red-400 hover:bg-white/10"
              onClick={onRemove}
            >
              Supprimer
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(56px,1fr))] gap-2.5">
        {card.chips.map((chip) => (
          <MaterialChip key={chip.key} chip={chip} onClick={onChipClick} />
        ))}
      </div>

      <Collapsible open={showDetails} className="pt-2">
        <dl className="border-t border-white/10 px-1 pt-2 text-sm">
          {card.details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-0.5">
              <dt className="opacity-80">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </Collapsible>

      {!card.active && (
        <div className="pointer-events-none absolute inset-0 z-10 rounded-xl bg-black/50" />
      )}
    </div>
  );
}