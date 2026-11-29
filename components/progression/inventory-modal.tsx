"use client";

import { useState } from "react";
import type { InventoryKind, InventoryTarget } from "@/lib/progression/types";
import { Modal, PrimaryButton, SecondaryButton } from "./modal";

const TITLES: Record<InventoryKind, string> = {
  ressource: "Ressource",
  ascension: "Matériaux d'ascension",
  weaponAscension: "Matériaux d'arme et de compétence",
  resonatorAscension: "Ascension du résonateur",
  skillUpgrade: "Amélioration de compétence",
};

const clamp = (n: number) => (Number.isFinite(n) ? Math.min(9999, Math.max(0, Math.trunc(n))) : 0);

export function InventoryModal({
  target,
  pending,
  onSave,
  onClose,
}: {
  target: InventoryTarget;
  pending: boolean;
  onSave: (quantities: Record<string, number>) => void;
  onClose: () => void;
}) {
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(target.entries.map((e) => [e.field, e.own])),
  );
  const set = (field: string, n: number) => setValues((v) => ({ ...v, [field]: clamp(n) }));

  return (
    <Modal
      title={TITLES[target.kind]}
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Annuler</SecondaryButton>
          <PrimaryButton disabled={pending} onClick={() => onSave(values)}>
            {pending ? "Enregistrement…" : "Enregistrer"}
          </PrimaryButton>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {target.entries.map((entry) => (
          <div key={entry.field} className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <img
                src={entry.image}
                alt=""
                className="size-12 rounded-md border border-white/10 object-contain p-1.5"
              />
              <label htmlFor={`inv-${entry.field}`} className="flex-1 text-sm font-semibold">
                {entry.name}
              </label>
              <input
                id={`inv-${entry.field}`}
                type="number"
                min={0}
                max={9999}
                value={values[entry.field]}
                onChange={(e) => set(entry.field, e.target.valueAsNumber)}
                className="w-24 rounded-lg border border-white/20 bg-[#111] px-2 py-1.5 text-right"
              />
            </div>
            <input
              type="range"
              min={0}
              max={9999}
              value={values[entry.field]}
              onChange={(e) => set(entry.field, Number(e.target.value))}
              aria-label={entry.name}
              className="w-full accent-blue-500"
            />
          </div>
        ))}
      </div>
    </Modal>
  );
}
