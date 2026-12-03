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

const collator = new Intl.Collator("fr", { numeric: true });

/** Toutes les lignes de toutes les tables du catalogue (les plus récentes d'abord). */
export async function getCatalogRows(): Promise<Record<EntityKey, Row[]>> {
  const delegates = prisma as unknown as Record<EntityKey, Delegate>;
  const entries = await Promise.all(
    ENTITY_KEYS.map(async (key) => {
      const rows = await delegates[key].findMany({ orderBy: { id: "desc" } });
      return [key, rows.map((row) => serialize(ENTITIES[key], row))] as const;
    }),
  );
  const result = Object.fromEntries(entries) as Record<EntityKey, Row[]>;

  // Versions : nom décroissant (3.10 avant 3.9, numérique et non alphabétique)
  const versionName = new Map(result.version.map((v) => [v.id, String(v.name)]));
  result.version.sort((a, b) => collator.compare(String(b.name), String(a.name)));

  // Bannières : version décroissante, puis partie 1 avant partie 2, puis ordre de création
  result.banner.sort(
    (a, b) =>
      collator.compare(
        versionName.get(b.versionId as number) ?? "",
        versionName.get(a.versionId as number) ?? "",
      ) ||
      Number(b.phase) - Number(a.phase) ||
      b.id - a.id,
  );

  return result;
}

export async function getPlayers(): Promise<PlayerRow[]> {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, username: true, email: true, role: true, createdAt: true },
  });
  return users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString().slice(0, 10) }));
}
