"use client";

import { useState } from "react";
import type { Chip } from "@/lib/progression/types";
import { Collapsible } from "./collapsible";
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
  const [open, setOpen] = useState(false);

  if (chips.length === 0) return null;

  return (
    <section className="rounded-[10px] border-b-[3px] border-b-red-900 bg-[#232323] px-5 py-4">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer select-none items-center justify-between text-left text-base font-semibold"
      >
        {title}
        <span
          aria-hidden
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          ▾
        </span>
      </button>

      <Collapsible
        open={open}
        className="grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-2.5 pt-3"
      >
        {chips.map((chip) => (
          <MaterialChip key={chip.key} chip={chip} onClick={onChipClick} />
        ))}
      </Collapsible>
    </section>
  );
}