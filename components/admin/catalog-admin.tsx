"use client";

import { useState, useTransition } from "react";
import { deleteEntity } from "@/app/(app)/admin/actions";
import { ENTITIES, ENTITY_KEYS, type EntityKey, type Row } from "@/lib/admin/entities";
import { Modal, PrimaryButton, SecondaryButton } from "@/components/progression/modal";
import { EntityFormModal } from "./entity-form-modal";

type ModalState =
  | { type: "form"; row: Row | null }
  | { type: "delete"; row: Row }
  | null;

export function CatalogAdmin({ rows }: { rows: Record<EntityKey, Row[]> }) {
  const [active, setActive] = useState<EntityKey>("character");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const def = ENTITIES[active];
  const labelOf = (row: Row) => def.display?.(row, rows) ?? String(row[def.titleField] ?? "—");
  const thumbOf = (row: Row) =>
    def.thumb?.(row, rows) ?? (def.imageField && row[def.imageField] ? String(row[def.imageField]) : null);
  const q = query.trim().toLowerCase();
  const visible = rows[active].filter((row) => labelOf(row).toLowerCase().includes(q));

  const confirmDelete = (row: Row) => {
    setError(null);
    startTransition(async () => {
      const result = await deleteEntity(active, row.id);
      if (result.ok) setModal(null);
      else setError(result.error);
    });
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5 p-4 text-white md:p-8">
      <header>
        <h1 className="text-2xl font-semibold">Catalogue</h1>
        <p className="text-sm opacity-70">
          Personnages, armes et matériaux utilisés par le calculateur de progression.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {ENTITY_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setActive(key);
              setQuery("");
            }}
            className={`rounded-full px-3 py-1.5 text-sm ${
              key === active ? "bg-[rgb(160,0,0)] font-semibold" : "bg-[#232323] hover:bg-white/10"
            }`}
          >
            {ENTITIES[key].plural}
            <span className="ml-1.5 text-xs opacity-60">{rows[key].length}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Rechercher parmi : ${def.plural.toLowerCase()}…`}
          className="min-w-0 flex-1 rounded-lg border border-white/20 bg-[#111] px-3 py-2"
        />
        <button
          type="button"
          onClick={() => setModal({ type: "form", row: null })}
          className="rounded-lg bg-[#232323] px-3.5 py-2 hover:bg-white/10"
        >
          + Ajouter
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg bg-[#232323] p-4 text-sm opacity-80">Aucun résultat.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((row) => (
            <li
              key={row.id}
              className="flex items-center gap-3 rounded-lg border-b-2 border-b-red-900 bg-[#232323] p-3"
            >
              {thumbOf(row) ? (
                <img
                  src={thumbOf(row)!}
                  alt=""
                  className="size-12 shrink-0 rounded-md bg-black/30 object-contain"
                />
              ) : (
                <div className="size-12 shrink-0 rounded-md bg-black/30" />
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{labelOf(row)}</div>
                <div className="text-xs text-white/50">#{row.id}</div>
              </div>
              <button
                type="button"
                onClick={() => setModal({ type: "form", row })}
                className="rounded border border-white/20 px-2.5 py-1 text-sm hover:bg-white/10"
              >
                Modifier
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setModal({ type: "delete", row });
                }}
                className="rounded border border-red-500/40 px-2.5 py-1 text-sm text-red-400 hover:bg-red-500/10"
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
      )}

      {modal?.type === "form" && (
        <EntityFormModal
          key={`${active}-${modal.row?.id ?? "new"}`}
          entityKey={active}
          row={modal.row}
          rows={rows}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === "delete" && (
        <Modal
          title={`Supprimer : ${def.label.toLowerCase()}`}
          onClose={() => setModal(null)}
          footer={
            <>
              <SecondaryButton onClick={() => setModal(null)}>Annuler</SecondaryButton>
              <PrimaryButton danger disabled={pending} onClick={() => confirmDelete(modal.row)}>
                {pending ? "Suppression…" : "Supprimer"}
              </PrimaryButton>
            </>
          }
        >
          <div className="flex flex-col gap-3 text-center">
            <p>
              Voulez-vous vraiment supprimer <strong>{labelOf(modal.row)}</strong> ?
            </p>
            {def.hasUserData && (
              <p className="text-sm text-amber-300">
                Les données des joueurs liées à cet élément (inventaires, personnages ou armes
                suivis) seront aussi supprimées.
              </p>
            )}
            {error && <p className="text-sm text-red-400">{error}</p>}
          </div>
        </Modal>
      )}
    </div>
  );
}