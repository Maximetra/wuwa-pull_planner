import type { Chip } from "@/lib/progression/types";
import { MaterialChip } from "./material-chip";

export function SummarySection({
  title,
  chips,
  onChipClick,
}: {
  title: string;
  chips: Chip[];
  onChipClick: (chip: Chip) => void;
}) {
  if (chips.length === 0) return null;

  return (
    <details className="rounded-[10px] border-b-[3px] border-b-red-900 bg-[#232323] px-5 py-4">
      <summary className="cursor-pointer select-none text-base font-semibold">{title}</summary>
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-2.5">
        {chips.map((chip) => (
          <MaterialChip key={chip.key} chip={chip} onClick={onChipClick} />
        ))}
      </div>
    </details>
  );
}
