import { prisma } from "@/lib/prisma";
import { ENTITIES, ENTITY_KEYS, type EntityDef, type EntityKey, type PlayerRow, type Row } from "./entities";

type Delegate = {
  findMany: (args: { orderBy: { id: "desc" } }) => Promise<Record<string, unknown>[]>;
};

function serialize(def: EntityDef, row: Record<string, unknown>): Row {
  const out: Row = { id: row.id as number };
  for (const field of def.fields) {
    const value = row[field.name];
    out[field.name] =
      value instanceof Date ? value.toISOString().slice(0, 10) : ((value ?? null) as string | number | null);
  }
  return out;
}

/** Toutes les lignes de toutes les tables du catalogue (les plus récentes d'abord). */
export async function getCatalogRows(): Promise<Record<EntityKey, Row[]>> {
  const delegates = prisma as unknown as Record<EntityKey, Delegate>;
  const entries = await Promise.all(
    ENTITY_KEYS.map(async (key) => {
      const rows = await delegates[key].findMany({ orderBy: { id: "desc" } });
      return [key, rows.map((row) => serialize(ENTITIES[key], row))] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<EntityKey, Row[]>;
}

export async function getPlayers(): Promise<PlayerRow[]> {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, username: true, email: true, role: true, createdAt: true },
  });
  return users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString().slice(0, 10) }));
}
