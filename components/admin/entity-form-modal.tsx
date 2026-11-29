"use client";

import { useState, useTransition } from "react";
import { saveEntity } from "@/app/(app)/admin/actions";
import { ENTITIES, type EntityDef, type FieldDef, type EntityKey, type Row } from "@/lib/admin/entities";
import { Modal, PrimaryButton, SecondaryButton } from "@/components/progression/modal";

const inputClass = "w-full rounded-lg border border-white/20 bg-[#111] px-3 py-2 text-white";

function initialValues(def: EntityDef, row: Row | null): Record<string, string> {
  const today = new Date().toISOString().slice(0, 10);
  const values: Record<string, string> = {};
  for (const field of def.fields) {
    const current = row?.[field.name];
    if (row) values[field.name] = current == null ? "" : String(current);
    else if (field.type === "date") values[field.name] = today;
    else values[field.name] = field.defaultValue == null ? "" : String(field.defaultValue);
  }
  return values;
}

/** Convertit les champs texte du formulaire dans le type attendu par le serveur. */
function toPayload(def: EntityDef, values: Record<string, string>) {
  const payload: Record<string, unknown> = {};
  for (const field of def.fields) {
    const raw = values[field.name] ?? "";
    if (field.type === "int") payload[field.name] = raw === "" ? NaN : Number(raw);
    else if (field.type === "relation") payload[field.name] = raw === "" ? null : Number(raw);
    else payload[field.name] = raw;
  }
  return payload;
}

function FieldInput({
  field,
  value,
  onChange,
  options,
}: {
  field: FieldDef;
  value: string;
  onChange: (value: string) => void;
  options: { id: number; label: string }[];
}) {
  const id = `field-${field.name}`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {field.label}
      </label>

      {field.type === "relation" ? (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          <option value="">— Aucun —</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <div className="flex items-center gap-2">
          <input
            id={id}
            type={field.type === "int" ? "number" : field.type === "date" ? "date" : "text"}
            inputMode={field.type === "url" ? "url" : undefined}
            min={field.min}
            max={field.max}
            maxLength={field.maxLength}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={inputClass}
          />
          {field.type === "url" && /^https?:\/\//.test(value) && (
            <img src={value} alt="" className="size-10 shrink-0 rounded object-contain" />
          )}
        </div>
      )}
    </div>
  );
}

export function EntityFormModal({
  entityKey,
  row,
  rows,
  onClose,
}: {
  entityKey: EntityKey;
  /** null = création. */
  row: Row | null;
  /** Lignes de toutes les tables, pour remplir les listes déroulantes. */
  rows: Record<EntityKey, Row[]>;
  onClose: () => void;
}) {
  const def = ENTITIES[entityKey];
  const [values, setValues] = useState(() => initialValues(def, row));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const optionsFor = (target: EntityKey) =>
    rows[target].map((r) => ({
      id: r.id,
      label: String(r[ENTITIES[target].titleField] ?? `#${r.id}`),
    }));

  const submit = () => {
    setError(null);
    startTransition(async () => {
      const result = await saveEntity(entityKey, row?.id ?? null, toPayload(def, values));
      if (result.ok) onClose();
      else setError(result.error);
    });
  };

  return (
    <Modal
      title={`${row ? "Modifier" : "Ajouter"} : ${def.label.toLowerCase()}`}
      onClose={onClose}
      footer={
        <>
          <SecondaryButton onClick={onClose}>Annuler</SecondaryButton>
          <PrimaryButton type="submit" form="entity-form" disabled={pending}>
            {pending ? "Enregistrement…" : "Enregistrer"}
          </PrimaryButton>
        </>
      }
    >
      <form
        id="entity-form"
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {def.fields.map((field) => (
          <FieldInput
            key={field.name}
            field={field}
            value={values[field.name] ?? ""}
            onChange={(v) => setValues((prev) => ({ ...prev, [field.name]: v }))}
            options={field.relation ? optionsFor(field.relation) : []}
          />
        ))}
        {error && <p className="text-sm text-red-400">{error}</p>}
      </form>
    </Modal>
  );
}
