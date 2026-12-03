"use client";

import type { ExtraIncomeFrequency, ExtraIncomeType } from "@/lib/pulls/engine";
import type { ExtraIncomeState, SettingsState } from "@/lib/pulls/types";
import { Card, CheckField, NumberField, SelectField } from "./fields";

type Patch = (patch: Partial<SettingsState>) => void;

export function AssetsCard({ settings, onChange }: { settings: SettingsState; onChange: Patch }) {
  return (
    <Card title="Ressources actuelles">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <NumberField label="Astrite" value={settings.astrite} onChange={(v) => onChange({ astrite: v })} />
        <NumberField label="Lunite" value={settings.lunite} onChange={(v) => onChange({ lunite: v })} />
        <NumberField
          label="Afterglow Coral"
          value={settings.afterglowCoral}
          onChange={(v) => onChange({ afterglowCoral: v })}
        />
        <NumberField
          label="Radiant Tides"
          value={settings.radiantTide}
          onChange={(v) => onChange({ radiantTide: v })}
        />
        <NumberField
          label="Forging Tides"
          value={settings.forgingTide}
          onChange={(v) => onChange({ forgingTide: v })}
        />
        <NumberField
          label="Lustrous Tides"
          value={settings.lustrousTide}
          onChange={(v) => onChange({ lustrousTide: v })}
          hint="Non utilisées dans les calculs"
        />
      </div>
    </Card>
  );
}

export function PityCard({ settings, onChange }: { settings: SettingsState; onChange: Patch }) {
  return (
    <Card title="Pitié actuelle" right={<span className="text-xs text-white/40">0 à 79</span>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <NumberField
            label="Personnage : tirages depuis le dernier 5★"
            value={settings.characterPity}
            max={79}
            onChange={(v) => onChange({ characterPity: v })}
          />
          <CheckField
            label="Garantie (50/50 perdu)"
            checked={settings.characterGuaranteed}
            onChange={(v) => onChange({ characterGuaranteed: v })}
          />
        </div>
        <div className="flex flex-col gap-3">
          <NumberField
            label="Arme : tirages depuis le dernier 5★"
            value={settings.weaponPity}
            max={79}
            onChange={(v) => onChange({ weaponPity: v })}
          />
          <p className="text-xs text-white/50">L&apos;arme à l&apos;affiche est toujours garantie.</p>
        </div>
      </div>
    </Card>
  );
}

export function IncomeCard({ settings, onChange }: { settings: SettingsState; onChange: Patch }) {
  return (
    <Card title="Revenus">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <NumberField
          label="Astrite par jour (quotidiennes)"
          value={settings.dailyAstrite}
          onChange={(v) => onChange({ dailyAstrite: v })}
        />
        <NumberField
          label="Astrite par version (hors quotidiennes)"
          value={settings.versionAstrite}
          onChange={(v) => onChange({ versionAstrite: v })}
          hint="Versé au démarrage de chaque version"
        />
        <NumberField
          label="Astrite par jour avec l'abonnement"
          value={settings.subscriptionAstrite}
          disabled={!settings.subscriptionEnabled}
          onChange={(v) => onChange({ subscriptionAstrite: v })}
        />
      </div>
      <div className="mt-4 flex flex-col gap-3">
        <CheckField
          label="J'ai l'abonnement Lunite (ou je compte le prendre)"
          hint="Ajoute ses Astrite chaque jour, et 300 Lunite tous les 30 jours"
          checked={settings.subscriptionEnabled}
          onChange={(v) => onChange({ subscriptionEnabled: v })}
        />
        <CheckField
          label="Convertir mes Afterglow Coral en Tides (8 pour 1)"
          checked={settings.convertCoralToTides}
          onChange={(v) => onChange({ convertCoralToTides: v })}
        />
        <CheckField
          label="Acheter un doublon de personnage avec des Afterglow Coral (360)"
          hint="Un seul par personnage ; il remplace un exemplaire à tirer"
          checked={settings.convertCoralToWaveband}
          onChange={(v) => onChange({ convertCoralToWaveband: v })}
        />
      </div>
    </Card>
  );
}

const TYPES: { value: ExtraIncomeType; label: string }[] = [
  { value: "ASTRITE", label: "Astrite" },
  { value: "RADIANT_TIDE", label: "Radiant Tide" },
  { value: "FORGING_TIDE", label: "Forging Tide" },
  { value: "LUNITE", label: "Lunite" },
];

const FREQUENCIES: { value: ExtraIncomeFrequency; label: string }[] = [
  { value: "DAILY", label: "Par jour" },
  { value: "WEEKLY", label: "Par semaine" },
  { value: "MONTHLY", label: "Par mois" },
  { value: "PER_VERSION", label: "Par version" },
  { value: "ONCE", label: "Une fois" },
];

const newKey = () => `new-${Math.random().toString(36).slice(2)}`;

export function ExtraIncomeCard({
  incomes,
  onChange,
}: {
  incomes: ExtraIncomeState[];
  onChange: (incomes: ExtraIncomeState[]) => void;
}) {
  const update = (key: string, patch: Partial<ExtraIncomeState>) =>
    onChange(incomes.map((i) => (i.key === key ? { ...i, ...patch } : i)));

  return (
    <Card
      title="Revenus supplémentaires"
      right={
        <button
          type="button"
          onClick={() =>
            onChange([
              ...incomes,
              { key: newKey(), type: "ASTRITE", amount: 0, frequency: "DAILY", onceOn: null },
            ])
          }
          className="rounded border border-white/20 px-2 py-1 text-xs hover:bg-white/10"
        >
          + Ajouter
        </button>
      }
    >
      {incomes.length === 0 ? (
        <p className="text-sm text-white/50">
          Aucun revenu supplémentaire (événements, achats récurrents...).
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {incomes.map((income) => (
            <div
              key={income.key}
              className="grid grid-cols-2 items-end gap-2 rounded-lg bg-black/20 p-2 sm:grid-cols-[1fr_1fr_1fr_auto]"
            >
              <SelectField
                label="Type"
                value={income.type}
                options={TYPES}
                onChange={(type) => update(income.key, { type })}
              />
              <NumberField
                label="Quantité"
                value={income.amount}
                onChange={(amount) => update(income.key, { amount })}
              />
              <SelectField
                label="Fréquence"
                value={income.frequency}
                options={FREQUENCIES}
                onChange={(frequency) => update(income.key, { frequency })}
              />
              <button
                type="button"
                aria-label="Supprimer"
                onClick={() => onChange(incomes.filter((i) => i.key !== income.key))}
                className="rounded px-2 py-2 text-white/60 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
              {income.frequency === "ONCE" && (
                <label className="col-span-2 flex flex-col gap-1 text-xs text-white/70 sm:col-span-4">
                  <span>Jour (reçu à 5 h, heure de Paris)</span>
                  <input
                    type="date"
                    value={income.onceOn ?? ""}
                    onChange={(e) => update(income.key, { onceOn: e.target.value || null })}
                    className="rounded-md border border-white/15 bg-[#111] px-2.5 py-2 text-sm text-white"
                  />
                </label>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
