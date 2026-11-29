import type { Chip, Tier } from "@/lib/progression/types";

const TIER_RGB: Record<Tier, string> = {
  default: "128,128,128",
  lv0: "0,255,55",
  lv1: "0,126,255",
  lv2: "183,0,255",
  lv3: "255,255,0",
};

/** Pastille « possédé / nécessaire » : cliquer ouvre la fenêtre d'inventaire. */
export function MaterialChip({
  chip,
  onClick,
}: {
  chip: Chip;
  onClick: (chip: Chip) => void;
}) {
  const rgb = TIER_RGB[chip.tier];

  return (
    <button
      type="button"
      onClick={() => onClick(chip)}
      title={chip.name}
      className="relative flex flex-col items-center gap-0.5 overflow-hidden rounded-md border border-white/10 p-2"
      style={{
        backgroundImage: `linear-gradient(to top, rgba(${rgb}, 0.45), rgba(${rgb}, 0) 55%)`,
        borderBottom: `2px solid rgba(${rgb}, 0.8)`,
      }}
    >
      {chip.toCraft > 0 && (
        <span
          className="absolute left-1 top-1 flex items-center gap-0.5 rounded bg-black/70 px-1 text-[11px]"
          title="À crafter à partir du palier inférieur"
        >
          <img src="/img/exchange.png" alt="" className="h-3 w-auto" />
          {chip.toCraft}
        </span>
      )}
      <img src={chip.image} alt={chip.name} className="size-9 object-contain p-0.5" />
      <span className="text-[11px] text-[#fbf0f0]">
        <span className={chip.own < chip.need ? "text-[#ff6d6d]" : undefined}>{chip.own}</span>/
        {chip.need}
      </span>
    </button>
  );
}