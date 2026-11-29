"use client";

import { useState } from "react";
import type { WeaponLevels, WeaponSetup } from "@/lib/progression/types";
import { Modal, PrimaryButton, SecondaryButton } from "./modal";
import { RangeField } from "./range-field";

export function WeaponSetupModal({
  setup,
  pending,
  onSave,
  onClose,
}: {
  setup: WeaponSetup;
  pending: boolean;
  onSave: (levels: WeaponLevels) => void;
  onClose: () => void;
}) {
  const [levels, setLevels] = useState<WeaponLevels>(
    () => setup.progress ?? { minLevel: 1, maxLevel: 90 },
  );

  return (
    <Modal
      title={setup.name}
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Annuler</SecondaryButton>
          <PrimaryButton disabled={pending} onClick={() => onSave(levels)}>
            {pending ? "Enregistrement…" : "Enregistrer"}
          </PrimaryButton>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <img src={setup.image} alt={setup.name} className="size-12 rounded-full object-cover" />
          <span className="text-sm opacity-70">
            {setup.progress ? "Modifier la progression" : "Ajouter au suivi"}
          </span>
        </div>
        <RangeField
          label="Niveau de l'arme"
          min={1}
          max={90}
          from={levels.minLevel}
          to={levels.maxLevel}
          onChange={(a, b) => setLevels({ minLevel: a, maxLevel: b })}
        />
      </div>
    </Modal>
  );
}
