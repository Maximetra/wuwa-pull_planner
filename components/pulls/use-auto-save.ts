"use client";

import { useEffect, useRef, useState } from "react";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

/**
 * Enregistre `value` après un court délai sans modification.
 * Rien n'est envoyé tant que la valeur est identique à celle déjà enregistrée.
 */
export function useAutoSave<T>(
  value: T,
  save: (value: T) => Promise<{ ok: boolean }>,
  delay = 800,
): SaveStatus {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const lastSaved = useRef(JSON.stringify(value));
  const saveRef = useRef(save);

  useEffect(() => {
    saveRef.current = save;
  });

  useEffect(() => {
    const json = JSON.stringify(value);
    if (json === lastSaved.current) return;

    setStatus("saving");
    const timer = setTimeout(async () => {
      try {
        const result = await saveRef.current(value);
        if (result.ok) {
          lastSaved.current = json;
          setStatus("saved");
        } else {
          setStatus("error");
        }
      } catch {
        setStatus("error");
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return status;
}
