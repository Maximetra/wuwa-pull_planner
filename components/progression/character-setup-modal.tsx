"use client";

import { useState } from "react";
import type { CharacterProgress } from "@/lib/materials/types";
import type { CharacterSetup } from "@/lib/progression/types";
import { Modal, PrimaryButton, SecondaryButton } from "./modal";
import { RangeField } from "./range-field";

const DEFAULT_PROGRESS: CharacterProgress = {
  minLevel: 1,
  maxLevel: 90,
  minNormalAttackLevel: 1,
  maxNormalAttackLevel: 10,
  minResonanceSkillLevel: 1,
  maxResonanceSkillLevel: 10,
  minResonanceLiberationLevel: 1,
  maxResonanceLiberationLevel: 10,
  minForteCircuitLevel: 1,
  maxForteCircuitLevel: 10,
  minIntroSkillLevel: 1,
  maxIntroSkillLevel: 10,
  firstTierTrace1: false,
  firstTierTrace2: false,
  firstTierTrace3: false,
  firstTierTrace4: false,
  secondTierTrace1: false,
  secondTierTrace2: false,
  secondTierTrace3: false,
  secondTierTrace4: false,
  firstInherentSkill: false,
  secondInherentSkill: false,
};

const SKILLS = [
  ["Attaque normale", "minNormalAttackLevel", "maxNormalAttackLevel"],
  ["Compétence de résonance", "minResonanceSkillLevel", "maxResonanceSkillLevel"],
  ["Libération de résonance", "minResonanceLiberationLevel", "maxResonanceLiberationLevel"],
  ["Circuit de Forte", "minForteCircuitLevel", "maxForteCircuitLevel"],
  ["Compétence d'intro", "minIntroSkillLevel", "maxIntroSkillLevel"],
] as const;

const FIRST_TRACES = [
  "firstTierTrace1",
  "firstTierTrace2",
  "firstTierTrace3",
  "firstTierTrace4",
] as const;
const SECOND_TRACES = [
  "secondTierTrace1",
  "secondTierTrace2",
  "secondTierTrace3",
  "secondTierTrace4",
] as const;
const INHERENT = ["firstInherentSkill", "secondInherentSkill"] as const;

type FlagKey =
  | (typeof FIRST_TRACES)[number]
  | (typeof SECOND_TRACES)[number]
  | (typeof INHERENT)[number];

function ImageToggle({
  image,
  checked,
  label,
  onChange,
}: {
  image: string | null;
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={checked}
      title={label}
      onClick={() => onChange(!checked)}
      className={`relative aspect-square rounded border-4 ${
        checked ? "border-[#4783b0]" : "border-transparent"
      }`}
    >
      {image ? (
        <img src={image} alt={label} className="size-full object-contain" />
      ) : (
        <span className="grid size-full place-items-center text-xs opacity-60">?</span>
      )}
      {checked && (
        <span className="absolute right-0 top-0 bg-[#4783b0] px-1 text-xs text-white">✓</span>
      )}
    </button>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 border-b border-white/10 pb-5">
      <div className="flex items-center justify-between">
        <h4 className="text-base font-bold text-[#a4b6ff]">{title}</h4>
        {action}
      </div>
      {children}
    </section>
  );
}

function SelectAll({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      Tout sélectionner
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function CharacterSetupModal({
  setup,
  pending,
  onSave,
  onClose,
}: {
  setup: CharacterSetup;
  pending: boolean;
  onSave: (progress: CharacterProgress) => void;
  onClose: () => void;
}) {
  const [p, setP] = useState<CharacterProgress>(() => ({
    ...DEFAULT_PROGRESS,
    ...setup.progress,
  }));

  const setFlags = (keys: readonly FlagKey[], value: boolean) =>
    setP((prev) => {
      const next = { ...prev };
      for (const key of keys) next[key] = value;
      return next;
    });

  const statKeys: readonly FlagKey[] = [...FIRST_TRACES, ...SECOND_TRACES];
  const inherentKeys: readonly FlagKey[] = INHERENT;

  // Colonnes de bonus de stats : forte principal, secondaire, secondaire, principal
  const traceImages = [
    setup.mainForteImage,
    setup.minorForteImage,
    setup.minorForteImage,
    setup.mainForteImage,
  ];

  return (
    <Modal
      title={setup.name}
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Annuler</SecondaryButton>
          <PrimaryButton disabled={pending} onClick={() => onSave(p)}>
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

        <Section title="Niveau">
          <RangeField
            label="Niveau du personnage"
            min={1}
            max={90}
            from={p.minLevel}
            to={p.maxLevel}
            onChange={(a, b) => setP((v) => ({ ...v, minLevel: a, maxLevel: b }))}
          />
        </Section>

        <Section title="Compétences">
          {SKILLS.map(([label, minKey, maxKey]) => (
            <RangeField
              key={label}
              label={label}
              min={1}
              max={10}
              from={p[minKey]}
              to={p[maxKey]}
              onChange={(a, b) => setP((v) => ({ ...v, [minKey]: a, [maxKey]: b }))}
            />
          ))}
        </Section>

        <Section
          title="Bonus de stats"
          action={
            <SelectAll
              checked={statKeys.every((k) => p[k])}
              onChange={(checked) => setFlags(statKeys, checked)}
            />
          }
        >
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col gap-3">
                <ImageToggle
                  image={traceImages[i]}
                  label={`Bonus de stats, palier 2 · ${i + 1}`}
                  checked={p[SECOND_TRACES[i]]}
                  onChange={(checked) => setFlags([SECOND_TRACES[i]], checked)}
                />
                <ImageToggle
                  image={traceImages[i]}
                  label={`Bonus de stats, palier 1 · ${i + 1}`}
                  checked={p[FIRST_TRACES[i]]}
                  onChange={(checked) => setFlags([FIRST_TRACES[i]], checked)}
                />
              </div>
            ))}
          </div>
        </Section>

        <Section
          title="Compétences inhérentes"
          action={
            <SelectAll
              checked={inherentKeys.every((k) => p[k])}
              onChange={(checked) => setFlags(inherentKeys, checked)}
            />
          }
        >
          <div className="grid grid-cols-4 gap-3">
            <ImageToggle
              image={setup.inherentSkill1}
              label="Compétence inhérente 1"
              checked={p.firstInherentSkill}
              onChange={(checked) => setFlags(["firstInherentSkill"], checked)}
            />
            <ImageToggle
              image={setup.inherentSkill2}
              label="Compétence inhérente 2"
              checked={p.secondInherentSkill}
              onChange={(checked) => setFlags(["secondInherentSkill"], checked)}
            />
          </div>
        </Section>
      </div>
    </Modal>
  );
}
