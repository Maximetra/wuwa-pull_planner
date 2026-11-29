"use client";

import { useState } from "react";
import { Modal } from "./modal";

export interface SelectItem {
  id: number;
  name: string;
  image: string;
}

/** Grille de choix (personnages ou armes pas encore suivis) avec recherche. */
export function SelectModal({
  title,
  items,
  onPick,
  onClose,
}: {
  title: string;
  items: SelectItem[];
  onPick: (id: number) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = items.filter((item) => item.name.toLowerCase().includes(q));

  return (
    <Modal title={title} onClose={onClose}>
      <input
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Rechercher…"
        className="mb-4 w-full rounded-lg border border-white/20 bg-[#111] px-3 py-2"
      />
      {filtered.length === 0 ? (
        <p className="text-sm opacity-70">Rien à ajouter ici.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-x-2.5 gap-y-6">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onPick(item.id)}
              className="flex flex-col items-center"
            >
              <img
                src={item.image}
                alt={item.name}
                className="aspect-square w-full rounded-lg border border-white/10 bg-black object-contain hover:brightness-110"
              />
              <span className="mt-1 text-center text-[11px] opacity-90">{item.name}</span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
