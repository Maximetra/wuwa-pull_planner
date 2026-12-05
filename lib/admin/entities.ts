/**
 * Description des tables du catalogue éditables depuis l'administration.
 * Ce fichier est partagé entre le serveur (validation) et le client (formulaires) :
 * il ne doit rien importer de Prisma.
 */

export const ENTITY_KEYS = [
  "character",
  "weapon",
  "element",
  "weaponType",
  "mainForte",
  "minorForte",
  "ressource",
  "ascension",
  "weaponAscension",
  "resonatorAscension",
  "skillUpgrade",
  "version",
  "banner",
] as const;

export type EntityKey = (typeof ENTITY_KEYS)[number];

export type FieldType = "text" | "url" | "int" | "date" | "relation";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  maxLength?: number;
  min?: number;
  max?: number;
  relation?: EntityKey;
  required?: boolean;
  defaultValue?: string | number;
  sortBy?: string;
  sortDesc?: boolean;
  /** Relations : ne propose que les lignes cibles dont ces champs ont ces valeurs. */
  where?: Record<string, string | number>;
  /** Relations : champ à renseigner avant celui-ci, et comment en tenir compte. */
  dependsOn?: {
    field: string;
    /** Seules les lignes ayant la même valeur que la ligne choisie pour ce champ sont proposées. */
    matchField?: string;
    /** Les lignes ayant la même valeur que la ligne choisie pour ce champ sont placées en tête. */
    pinField?: string;
  };
}

export interface EntityDef {
  key: EntityKey;
  label: string;
  plural: string;
  titleField: string;
  imageField?: string;
  /** Libellé calculé à partir de la ligne et des autres tables (remplace titleField dans la liste). */
  display?: (row: Row, rows: Record<EntityKey, Row[]>) => string;
  /** Miniature calculée (remplace imageField dans la liste). */
  thumb?: (row: Row, rows: Record<EntityKey, Row[]>) => string | null;
  hasUserData: boolean;
  fields: FieldDef[];
}

/** Une ligne du catalogue, prête à être envoyée au navigateur (dates en AAAA-MM-JJ). */
export type Row = { id: number } & Record<string, string | number | null>;

type Rows = Record<EntityKey, Row[]>;

/** Valeur d'un champ d'une ligne liée (par exemple le nom du personnage d'une bannière). */
const lookup = (rows: Rows, key: EntityKey, id: unknown, field = "name") => {
  const found = rows[key].find((r) => r.id === id);
  return found?.[field] != null ? String(found[field]) : "?";
};

const nameImage: FieldDef[] = [
  { name: "name", label: "Nom", type: "text", maxLength: 30 },
  { name: "image", label: "Image (URL)", type: "url", maxLength: 255 },
];

const relation = (
  name: string,
  label: string,
  target: EntityKey,
  extra: Partial<FieldDef> = {},
): FieldDef => ({
  name,
  label,
  type: "relation",
  relation: target,
  required: false,
  ...extra,
});

const releaseDate: FieldDef = { name: "releaseDate", label: "Date de sortie", type: "date" };
const rarity: FieldDef = {
  name: "rarity",
  label: "Rareté (1 à 5)",
  type: "int",
  min: 1,
  max: 5,
  defaultValue: 5,
};

const phase: FieldDef = {
  name: "phase",
  label: "Partie",
  type: "int",
  min: 1,
  max: 2,
  defaultValue: 1,
};

export const ENTITIES: Record<EntityKey, EntityDef> = {
  character: {
    key: "character",
    label: "Personnage",
    plural: "Personnages",
    titleField: "name",
    imageField: "image",
    hasUserData: true,
    fields: [
      ...nameImage,
      { name: "inherentSkill1", label: "Compétence inhérente 1 (URL)", type: "url", maxLength: 255 },
      { name: "inherentSkill2", label: "Compétence inhérente 2 (URL)", type: "url", maxLength: 255 },
      releaseDate,
      rarity,
      relation("elementId", "Élément", "element"),
      relation("weaponTypeId", "Type d'arme", "weaponType"),
      relation("mainForteId", "Forte principal", "mainForte"),
      relation("minorForteId", "Forte secondaire", "minorForte"),
      relation("ressourceId", "Ressource", "ressource"),
      relation("ascensionId", "Matériaux d'ascension", "ascension"),
      relation("skillUpgradeId", "Amélioration de compétence", "skillUpgrade"),
      relation("resonatorAscensionId", "Ascension de résonateur", "resonatorAscension"),
      relation("weaponAscensionId", "Matériaux d'arme et de compétence", "weaponAscension"),
    ],
  },
  weapon: {
    key: "weapon",
    label: "Arme",
    plural: "Armes",
    titleField: "name",
    imageField: "image",
    hasUserData: true,
    fields: [
      ...nameImage,
      releaseDate,
      rarity,
      relation("weaponTypeId", "Type d'arme", "weaponType"),
      relation("ascensionId", "Matériaux d'ascension", "ascension"),
      relation("weaponAscensionId", "Matériaux d'arme et de compétence", "weaponAscension"),
    ],
  },
  element: {
    key: "element",
    label: "Élément",
    plural: "Éléments",
    titleField: "name",
    imageField: "image",
    hasUserData: false,
    fields: nameImage,
  },
  weaponType: {
    key: "weaponType",
    label: "Type d'arme",
    plural: "Types d'arme",
    titleField: "name",
    imageField: "image",
    hasUserData: false,
    fields: nameImage,
  },
  mainForte: {
    key: "mainForte",
    label: "Forte principal",
    plural: "Fortes principaux",
    titleField: "name",
    imageField: "image",
    hasUserData: false,
    fields: nameImage,
  },
  minorForte: {
    key: "minorForte",
    label: "Forte secondaire",
    plural: "Fortes secondaires",
    titleField: "name",
    imageField: "image",
    hasUserData: false,
    fields: nameImage,
  },
  ressource: {
    key: "ressource",
    label: "Ressource",
    plural: "Ressources",
    titleField: "name",
    imageField: "image",
    hasUserData: true,
    fields: nameImage,
  },
  ascension: {
    key: "ascension",
    label: "Matériaux d'ascension",
    plural: "Matériaux d'ascension",
    titleField: "lfName",
    imageField: "lfImage",
    hasUserData: true,
    fields: [
      { name: "lfName", label: "Palier 1 : nom", type: "text", maxLength: 50 },
      { name: "lfImage", label: "Palier 1 : image (URL)", type: "url", maxLength: 255 },
      { name: "mfName", label: "Palier 2 : nom", type: "text", maxLength: 50 },
      { name: "mfImage", label: "Palier 2 : image (URL)", type: "url", maxLength: 255 },
      { name: "hfName", label: "Palier 3 : nom", type: "text", maxLength: 50 },
      { name: "hfImage", label: "Palier 3 : image (URL)", type: "url", maxLength: 255 },
      { name: "ffName", label: "Palier 4 : nom", type: "text", maxLength: 50 },
      { name: "ffImage", label: "Palier 4 : image (URL)", type: "url", maxLength: 255 },
    ],
  },
  weaponAscension: {
    key: "weaponAscension",
    label: "Matériaux d'arme et de compétence",
    plural: "Matériaux d'arme et de compétence",
    titleField: "greenName",
    imageField: "greenImage",
    hasUserData: true,
    fields: [
      { name: "greenName", label: "Vert : nom", type: "text", maxLength: 50 },
      { name: "greenImage", label: "Vert : image (URL)", type: "url", maxLength: 255 },
      { name: "blueName", label: "Bleu : nom", type: "text", maxLength: 50 },
      { name: "blueImage", label: "Bleu : image (URL)", type: "url", maxLength: 255 },
      { name: "purpleName", label: "Violet : nom", type: "text", maxLength: 50 },
      { name: "purpleImage", label: "Violet : image (URL)", type: "url", maxLength: 255 },
      { name: "yellowName", label: "Jaune : nom", type: "text", maxLength: 50 },
      { name: "yellowImage", label: "Jaune : image (URL)", type: "url", maxLength: 255 },
    ],
  },
  resonatorAscension: {
    key: "resonatorAscension",
    label: "Ascension de résonateur",
    plural: "Ascensions de résonateur",
    titleField: "name",
    imageField: "image",
    hasUserData: true,
    fields: nameImage,
  },
  skillUpgrade: {
    key: "skillUpgrade",
    label: "Amélioration de compétence",
    plural: "Améliorations de compétence",
    titleField: "name",
    imageField: "image",
    hasUserData: true,
    fields: nameImage,
  },
  version: {
    key: "version",
    label: "Version",
    plural: "Versions",
    titleField: "name",
    imageField: "image",
    hasUserData: false,
    fields: [
      { name: "name", label: "Nom", type: "text", maxLength: 30 },
      { name: "startsOn", label: "Date de sortie", type: "date" },
    ]
  },
  banner: {
    key: "banner",
    label: "Bannière",
    plural: "Bannières",
    titleField: "id",
    hasUserData: false,
    display: (row, rows) =>
      `v${lookup(rows, "version", row.versionId)} · partie ${row.phase} · ${lookup(rows, "character", row.characterId)}`,
    thumb: (row, rows) => {
      const image = rows.character.find((r) => r.id === row.characterId)?.image;
      return image ? String(image) : null;
    },
    fields: [
      relation("versionId", "Version", "version", { sortDesc: true }),
      phase,
      relation("characterId", "Personnage", "character", {
        where: { rarity: 5 },
        sortBy: "releaseDate",
        sortDesc: true,
      }),
      relation("weaponId", "Arme", "weapon", {
        where: { rarity: 5 },
        dependsOn: { field: "characterId", matchField: "weaponTypeId", pinField: "releaseDate" },
      }),
    ],
  },
};

export interface PlayerRow {
  id: string;
  name: string;
  username: string | null;
  email: string;
  role: string | null;
  createdAt: string;
}
