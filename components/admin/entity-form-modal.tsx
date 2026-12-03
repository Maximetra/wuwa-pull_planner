"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { saveEntity } from "@/app/(app)/admin/actions";
import { ENTITIES, type EntityDef, type FieldDef, type EntityKey, type Row } from "@/lib/admin/entities";
import { Modal, PrimaryButton, SecondaryButton } from "@/components/progression/modal";

const collator = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });

type Option = { id: number; label: string; image: string | null };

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

function Thumb({ src }: { src: string | null }) {
  return src ? (
    <img src={src} alt="" className="size-8 shrink-0 rounded bg-black/30 object-contain" />
  ) : (
    <div className="size-8 shrink-0 rounded bg-black/30" />
  );
}

function RelationSelect({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  // Ferme le menu quand on clique en dehors
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const selected = options.find((o) => String(o.id) === value) ?? null;
  const q = query.trim().toLowerCase();
  const filtered = options.filter((o) => o.label.toLowerCase().includes(q));

  const choose = (next: string) => {
    onChange(next);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={rootRef} className="flex flex-col gap-1">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-lg border border-white/20 bg-[#111] px-3 py-2 text-left text-white"
      >
        {selected ? (
          <>
            <Thumb src={selected.image} />
            <span className="min-w-0 flex-1 truncate">{selected.label}</span>
          </>
        ) : (
          <span className="flex-1 opacity-60">— Aucun —</span>
        )}
        <span className="text-xs opacity-60">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="rounded-lg border border-white/20 bg-[#111]">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Évite de soumettre le formulaire avec Entrée
              if (e.key === "Enter") {
                e.preventDefault();
                if (filtered[0]) choose(String(filtered[0].id));
              }
            }}
            placeholder="Rechercher…"
            className="w-full border-b border-white/10 bg-transparent px-3 py-2 text-white outline-none"
          />
          <ul role="listbox" className="max-h-60 overflow-y-auto">
            <li>
              <button
                type="button"
                onClick={() => choose("")}
                className="w-full px-3 py-2 text-left text-sm opacity-70 hover:bg-white/10"
              >
                — Aucun —
              </button>
            </li>
            {filtered.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={String(o.id) === value}
                  onClick={() => choose(String(o.id))}
                  className={`flex w-full items-center gap-2 px-3 py-1.5 text-left hover:bg-white/10 ${
                    String(o.id) === value ? "bg-white/5" : ""
                  }`}
                >
                  <Thumb src={o.image} />
                  <span className="truncate">{o.label}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && <li className="px-3 py-2 text-sm opacity-60">Aucun résultat.</li>}
          </ul>
        </div>
      )}
    </div>
  );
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
  options: Option[];
}) {
  const id = `field-${field.name}`;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {field.label}
      </label>

      {field.type === "relation" ? (
        <RelationSelect id={id} value={value} onChange={onChange} options={options} />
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

  const optionsFor = (target: EntityKey): Option[] => {
    const targetDef = ENTITIES[target];
    return rows[target]
      .map((r) => ({
        id: r.id,
        label: String(r[targetDef.titleField] ?? `#${r.id}`),
        image: targetDef.imageField && r[targetDef.imageField] ? String(r[targetDef.imageField]) : null,
      }))
      .sort((a, b) => collator.compare(a.label, b.label));
  };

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
