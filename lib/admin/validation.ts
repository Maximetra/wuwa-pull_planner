import { z } from "zod";
import type { EntityDef } from "./entities";

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/** Construit le schéma de validation d'une table à partir de sa description. */
export function buildSchema(def: EntityDef) {
  const shape: Record<string, z.ZodType> = {};

  for (const field of def.fields) {
    const label = field.label;
    switch (field.type) {
      case "text":
        shape[field.name] = z
          .string({ message: `${label} : texte requis` })
          .trim()
          .min(1, `${label} : champ requis`)
          .max(field.maxLength ?? 255, `${label} : ${field.maxLength ?? 255} caractères maximum`);
        break;
      case "url":
        shape[field.name] = z
          .string({ message: `${label} : URL requise` })
          .trim()
          .max(field.maxLength ?? 255, `${label} : ${field.maxLength ?? 255} caractères maximum`)
          .refine(isHttpUrl, `${label} : URL invalide (http ou https)`);
        break;
      case "int":
        shape[field.name] = z
          .number({ message: `${label} : nombre requis` })
          .int(`${label} : nombre entier requis`)
          .min(field.min ?? 0, `${label} : minimum ${field.min ?? 0}`)
          .max(field.max ?? 1_000_000, `${label} : maximum ${field.max ?? 1_000_000}`);
        break;
      case "date":
        shape[field.name] = z
          .string({ message: `${label} : date requise` })
          .regex(/^\d{4}-\d{2}-\d{2}$/, `${label} : date invalide`);
        break;
      case "relation":
        shape[field.name] =
          field.required === false
            ? z.number({ message: `${label} : valeur invalide` }).int().nullable()
            : z.number({ message: `${label} : valeur requise` }).int();
        break;
    }
  }

  return z.object(shape);
}

/** Convertit les valeurs validées en données Prisma (les dates deviennent des Date UTC). */
export function toDbData(def: EntityDef, values: Record<string, unknown>) {
  const data: Record<string, unknown> = {};
  for (const field of def.fields) {
    const value = values[field.name];
    data[field.name] =
      field.type === "date" ? new Date(`${value as string}T00:00:00.000Z`) : value;
  }
  return data;
}
