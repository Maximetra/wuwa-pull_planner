"use client";

import { useMemo, useState, useTransition } from "react";
import { applyFilters } from "@/lib/progression/filter";
import {
  removeCharacter,
  removeWeapon,
  saveInventory,
  saveUserCharacter,
  saveUserWeapon,
  setCharacterActive,
  setWeaponActive,
} from "@/app/(app)/progression/actions";
import type { Chip, ProgressionData } from "@/lib/progression/types";
import { CharacterSetupModal } from "./character-setup-modal";
import { DEFAULT_FILTERS, FilterBar, type FilterState } from "./filter-bar";
import { ConfirmModal } from "./confirm-modal";
import { InventoryModal } from "./inventory-modal";
import { PlanCard } from "./plan-card";
import { SelectModal } from "./select-modal";
import { SummarySection } from "./summary-section";
import { WeaponSetupModal } from "./weapon-setup-modal";

type ModalState =
  | { type: "inventory"; key: string }
  | { type: "pickCharacter" }
  | { type: "setupCharacter"; id: number }
  | { type: "removeCharacter"; id: number }
  | { type: "pickWeapon" }
  | { type: "setupWeapon"; id: number }
  | { type: "removeWeapon"; id: number }
  | null;

export function ProgressionView({ data }: { data: ProgressionData }) {
  const [modal, setModal] = useState<ModalState>(null);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const characters = useMemo(
    () => applyFilters(data.characters, filters),
    [data.characters, filters],
  );
  const weapons = useMemo(() => applyFilters(data.weapons, filters), [data.weapons, filters]);

  const [pending, startTransition] = useTransition();

  const close = () => setModal(null);

  /** Lance une action serveur ; les données de la page se rafraîchissent toutes seules. */
  const run = (task: () => Promise<void>, closeAfter = true) => {
    startTransition(async () => {
      try {
        await task();
        if (closeAfter) setModal(null);
      } catch (error) {
        console.error(error);
        alert("L'opération a échoué. Réessayez.");
      }
    });
  };

  const openInventory = (chip: Chip) =>
    setModal({ type: "inventory", key: `${chip.kind}:${chip.id}` });

  const inventoryTarget = modal?.type === "inventory" ? data.inventory[modal.key] : undefined;
  const characterSetup =
    modal?.type === "setupCharacter"
      ? data.characterSetups.find((c) => c.id === modal.id)
      : undefined;
  const weaponSetup =
    modal?.type === "setupWeapon" ? data.weaponSetups.find((w) => w.id === modal.id) : undefined;
  const characterToRemove =
    modal?.type === "removeCharacter"
      ? data.characters.find((c) => c.id === modal.id)
      : undefined;
  const weaponToRemove =
    modal?.type === "removeWeapon" ? data.weapons.find((w) => w.id === modal.id) : undefined;

  const addableCharacters = data.characterSetups.filter((c) => c.progress === null);
  const addableWeapons = data.weaponSetups.filter((w) => w.progress === null);

  const s = data.summaries;

  return (
    <div className="text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 p-4 md:p-8">
        <header className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
          <div>
            <h1 className="text-2xl font-semibold">Calculateur de progression</h1>
            <p className="text-sm opacity-70">
              Calculez les matériaux nécessaires pour monter vos personnages et vos armes.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setModal({ type: "pickCharacter" })}
              className="rounded-lg bg-[#232323] px-3.5 py-2"
            >
              + Ajouter un personnage
            </button>
            <button
              type="button"
              onClick={() => setModal({ type: "pickWeapon" })}
              className="rounded-lg bg-[#232323] px-3.5 py-2"
            >
              + Ajouter une arme
            </button>
          </div>
        </header>

        <SummarySection title="Résumé des ressources" chips={s.ressources} onChipClick={openInventory} />
        <SummarySection title="Résumé des ascensions" chips={s.ascensions} onChipClick={openInventory} />
        <SummarySection
          title="Résumé des ascensions d'arme"
          chips={s.weaponAscensions}
          onChipClick={openInventory}
        />
        <SummarySection
          title="Résumé des ascensions de résonateur"
          chips={s.resonatorAscensions}
          onChipClick={openInventory}
        />
        <SummarySection
          title="Résumé des améliorations de compétence"
          chips={s.skillUpgrades}
          onChipClick={openInventory}
        />
        <FilterBar
          elements={data.filters.elements}
          weaponTypes={data.filters.weaponTypes}
          value={filters}
          onChange={setFilters}
        />

        {data.characters.length > 0 && (
          <>
            <h2 className="text-xl font-semibold">Progression des personnages</h2>
            <section className="grid grid-cols-1 gap-4 pb-6 md:grid-cols-[repeat(auto-fill,minmax(320px,1fr))]">
              {characters.map((card) => (
                <PlanCard
                  key={card.id}
                  card={card}
                  onChipClick={openInventory}
                  onToggleActive={(active) => run(() => setCharacterActive(card.id, active), false)}
                  onEdit={() => setModal({ type: "setupCharacter", id: card.id })}
                  onRemove={() => setModal({ type: "removeCharacter", id: card.id })}
                />
              ))}
            </section>
          </>
        )}

        {data.weapons.length > 0 && (
          <>
            <h2 className="text-xl font-semibold">Progression des armes</h2>
            <section className="grid grid-cols-1 gap-4 pb-6 md:grid-cols-[repeat(auto-fill,minmax(320px,1fr))]">
              {weapons.map((card) => (
                <PlanCard
                  key={card.id}
                  card={card}
                  onChipClick={openInventory}
                  onToggleActive={(active) => run(() => setWeaponActive(card.id, active), false)}
                  onEdit={() => setModal({ type: "setupWeapon", id: card.id })}
                  onRemove={() => setModal({ type: "removeWeapon", id: card.id })}
                />
              ))}
            </section>
          </>
        )}
      </div>

      {pending && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40">
          <div className="rounded-lg bg-[#1a1a1a] px-6 py-4">Enregistrement…</div>
        </div>
      )}

      {inventoryTarget && (
        <InventoryModal
          key={`${inventoryTarget.kind}:${inventoryTarget.id}`}
          target={inventoryTarget}
          pending={pending}
          onClose={close}
          onSave={(quantities) =>
            run(() => saveInventory(inventoryTarget.kind, inventoryTarget.id, quantities))
          }
        />
      )}

      {modal?.type === "pickCharacter" && (
        <SelectModal
          title="Choisir un personnage"
          items={addableCharacters}
          onClose={close}
          onPick={(id) => setModal({ type: "setupCharacter", id })}
        />
      )}

      {characterSetup && (
        <CharacterSetupModal
          key={characterSetup.id}
          setup={characterSetup}
          pending={pending}
          onClose={close}
          onSave={(progress) => run(() => saveUserCharacter(characterSetup.id, progress))}
        />
      )}

      {characterToRemove && (
        <ConfirmModal
          title="Supprimer le personnage"
          message={`Voulez-vous vraiment supprimer ${characterToRemove.name} de votre suivi ?`}
          image={characterToRemove.image}
          confirmLabel="Supprimer"
          pending={pending}
          onClose={close}
          onConfirm={() => run(() => removeCharacter(characterToRemove.id))}
        />
      )}

      {modal?.type === "pickWeapon" && (
        <SelectModal
          title="Choisir une arme"
          items={addableWeapons}
          onClose={close}
          onPick={(id) => setModal({ type: "setupWeapon", id })}
        />
      )}

      {weaponSetup && (
        <WeaponSetupModal
          key={weaponSetup.id}
          setup={weaponSetup}
          pending={pending}
          onClose={close}
          onSave={(levels) => run(() => saveUserWeapon(weaponSetup.id, levels))}
        />
      )}

      {weaponToRemove && (
        <ConfirmModal
          title="Supprimer l'arme"
          message={`Voulez-vous vraiment supprimer ${weaponToRemove.name} de votre suivi ?`}
          image={weaponToRemove.image}
          confirmLabel="Supprimer"
          pending={pending}
          onClose={close}
          onConfirm={() => run(() => removeWeapon(weaponToRemove.id))}
        />
      )}
    </div>
  );
}