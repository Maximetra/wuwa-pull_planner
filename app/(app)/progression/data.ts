import { getCharacterNeededMaterials } from "@/lib/materials/character";
import { synthesize } from "@/lib/materials/crafting";
import { mergeTotals } from "@/lib/materials/totals";
import { ASCENSION_TIERS, WEAPON_COLORS, type MaterialTotals } from "@/lib/materials/types";
import { getWeaponNeededMaterials } from "@/lib/materials/weapon";
import { prisma } from "@/lib/prisma";
import type {
  Chip,
  InventoryKind,
  InventoryTarget,
  PlanCard,
  ProgressionData,
  Tier,
} from "./types";

const TIERS: Tier[] = ["lv0", "lv1", "lv2", "lv3"];

interface Named {
  id: number;
  name: string;
  image: string;
}

interface Item {
  field: string;
  name: string;
  image: string;
}

interface AscensionRow {
  id: number;
  lfName: string;
  lfImage: string;
  mfName: string;
  mfImage: string;
  hfName: string;
  hfImage: string;
  ffName: string;
  ffImage: string;
}

interface WeaponAscensionRow {
  id: number;
  greenName: string;
  greenImage: string;
  blueName: string;
  blueImage: string;
  purpleName: string;
  purpleImage: string;
  yellowName: string;
  yellowImage: string;
}

const ascensionItems = (a: AscensionRow): Item[] => [
  { field: "lf", name: a.lfName, image: a.lfImage },
  { field: "mf", name: a.mfName, image: a.mfImage },
  { field: "hf", name: a.hfName, image: a.hfImage },
  { field: "ff", name: a.ffName, image: a.ffImage },
];

const weaponAscensionItems = (w: WeaponAscensionRow): Item[] => [
  { field: "green", name: w.greenName, image: w.greenImage },
  { field: "blue", name: w.blueName, image: w.blueImage },
  { field: "purple", name: w.purpleName, image: w.purpleImage },
  { field: "yellow", name: w.yellowName, image: w.yellowImage },
];

const byId = <T extends { id: number }>(rows: T[]) => new Map(rows.map((r) => [r.id, r] as const));

const toMap = <T, V>(rows: T[], key: (r: T) => number, value: (r: T) => V) =>
  new Map(rows.map((r) => [key(r), value(r)] as const));

const countTrue = (...flags: boolean[]) => flags.filter(Boolean).length;

/** Charge tout ce dont la page de progression a besoin pour un joueur. */
export async function getProgression(userId: string): Promise<ProgressionData> {
  const [
    userCharacters,
    userWeapons,
    characters,
    weapons,
    ressources,
    ascensions,
    weaponAscensions,
    resonatorAscensions,
    skillUpgrades,
    userRessources,
    userAscensions,
    userWeaponAscensions,
    userResonatorAscensions,
    userSkillUpgrades,
    elementList,
    weaponTypeList,
  ] = await Promise.all([
    prisma.userCharacter.findMany({ where: { userId }, orderBy: { id: "asc" } }),
    prisma.userWeapon.findMany({ where: { userId }, orderBy: { id: "asc" } }),
    prisma.character.findMany({
      include: { element: true, weaponType: true, mainForte: true, minorForte: true },
      orderBy: { releaseDate: "desc" },
    }),
    prisma.weapon.findMany({ include: { weaponType: true }, orderBy: { releaseDate: "desc" } }),
    prisma.ressource.findMany({ orderBy: { id: "asc" } }),
    prisma.ascension.findMany({ orderBy: { id: "asc" } }),
    prisma.weaponAscension.findMany({ orderBy: { id: "asc" } }),
    prisma.resonatorAscension.findMany({ orderBy: { id: "asc" } }),
    prisma.skillUpgrade.findMany({ orderBy: { id: "asc" } }),
    prisma.userRessource.findMany({ where: { userId } }),
    prisma.userAscension.findMany({ where: { userId } }),
    prisma.userWeaponAscension.findMany({ where: { userId } }),
    prisma.userResonatorAscension.findMany({ where: { userId } }),
    prisma.userSkillUpgrade.findMany({ where: { userId } }),
    prisma.element.findMany({ orderBy: { id: "asc" } }),
    prisma.weaponType.findMany({ orderBy: { id: "asc" } }),
  ]);

  // ── Inventaire du joueur ───────────────────────────────────────────────
  const ownRessource = toMap(userRessources, (r) => r.ressourceId, (r) => r.quantity);
  const ownResonator = toMap(userResonatorAscensions, (r) => r.resonatorAscensionId, (r) => r.quantity);
  const ownSkill = toMap(userSkillUpgrades, (r) => r.skillUpgradeId, (r) => r.quantity);
  const ownAscension = toMap(userAscensions, (r) => r.ascensionId, (r) => [
    r.quantityLf,
    r.quantityMf,
    r.quantityHf,
    r.quantityFf,
  ]);
  const ownWeaponAscension = toMap(userWeaponAscensions, (r) => r.weaponAscensionId, (r) => [
    r.quantityGreen,
    r.quantityBlue,
    r.quantityPurple,
    r.quantityYellow,
  ]);

  // ── Catalogue indexé ───────────────────────────────────────────────────
  const characterById = byId(characters);
  const weaponById = byId(weapons);
  const ressourceById = byId(ressources);
  const ascensionById = byId(ascensions);
  const weaponAscensionById = byId(weaponAscensions);
  const resonatorById = byId(resonatorAscensions);
  const skillById = byId(skillUpgrades);

  // ── Besoins ────────────────────────────────────────────────────────────
  // Les cartes montrent le coût de chaque élément, qu'il soit actif ou non.
  const characterNeeds = userCharacters.flatMap((uc) => {
    const character = characterById.get(uc.characterId);
    return character
      ? [{ uc, character, totals: getCharacterNeededMaterials(uc, character) }]
      : [];
  }).sort((a, b) => b.character.releaseDate.getTime() - a.character.releaseDate.getTime());
  const weaponNeeds = userWeapons.flatMap((uw) => {
    const weapon = weaponById.get(uw.weaponId);
    return weapon
      ? [{ uw, weapon, totals: getWeaponNeededMaterials({ ...uw, active: true }, weapon) }]
      : [];
  }).sort((a, b) => b.weapon.releaseDate.getTime() - a.weapon.releaseDate.getTime());

  // Le résumé ne compte que les éléments cochés « actifs ».
  const summaryTotals = mergeTotals(
    ...characterNeeds.filter(({ uc }) => uc.active).map(({ totals }) => totals),
    ...weaponNeeds.filter(({ uw }) => uw.active).map(({ totals }) => totals),
  );

  // ── Fabrique de pastilles ──────────────────────────────────────────────
  const singleChips = (
    kind: InventoryKind,
    tier: Tier,
    items: Map<number, Named>,
    own: Map<number, number>,
    need: Record<number, number>,
    id: number | null,
    always = false,
  ): Chip[] => {
    const item = id == null ? undefined : items.get(id);
    if (!item) return [];
    const needed = need[item.id] ?? 0;
    if (needed <= 0 && !always) return [];
    return [
      {
        key: `${kind}:${item.id}`,
        kind,
        id: item.id,
        tier,
        name: item.name,
        image: item.image,
        own: own.get(item.id) ?? 0,
        need: needed,
        toCraft: 0,
      },
    ];
  };

  function tieredChips<R extends { id: number }>(
    kind: "ascension" | "weaponAscension",
    rows: Map<number, R>,
    itemsOf: (row: R) => Item[],
    ownMap: Map<number, number[]>,
    needOf: (id: number) => number[],
    id: number | null,
    always: boolean,
  ): Chip[] {
    const row = id == null ? undefined : rows.get(id);
    if (!row) return [];
    const need = needOf(row.id);
    if (!always && need.every((n) => n <= 0)) return [];
    const own = ownMap.get(row.id) ?? [0, 0, 0, 0];
    const steps = synthesize(own, need);

    return itemsOf(row).map((item, i) => ({
      key: `${kind}:${row.id}:${item.field}`,
      kind,
      id: row.id,
      tier: TIERS[i],
      name: item.name,
      image: item.image,
      own: own[i],
      need: need[i],
      toCraft: i === 0 ? 0 : steps[i].craft,
    }));
  }

  const ascensionNeed = (t: MaterialTotals) => (id: number) =>
    ASCENSION_TIERS.map((tier) => t.ascension[id]?.[tier] ?? 0);
  const weaponAscensionNeed = (t: MaterialTotals) => (id: number) =>
    WEAPON_COLORS.map((color) => t.weaponAscension[id]?.[color] ?? 0);

  const ressourceChips = (t: MaterialTotals, id: number | null, always = false) =>
    singleChips("ressource", "default", ressourceById, ownRessource, t.ressource, id, always);
  const resonatorChips = (t: MaterialTotals, id: number | null, always = false) =>
    singleChips(
      "resonatorAscension",
      "lv3",
      resonatorById,
      ownResonator,
      t.resonatorAscension,
      id,
      always,
    );
  const skillChips = (t: MaterialTotals, id: number | null, always = false) =>
    singleChips("skillUpgrade", "lv3", skillById, ownSkill, t.skillUpgrade, id, always);
  const ascensionChips = (t: MaterialTotals, id: number | null, always = false) =>
    tieredChips("ascension", ascensionById, ascensionItems, ownAscension, ascensionNeed(t), id, always);
  const weaponAscensionChips = (t: MaterialTotals, id: number | null, always = false) =>
    tieredChips(
      "weaponAscension",
      weaponAscensionById,
      weaponAscensionItems,
      ownWeaponAscension,
      weaponAscensionNeed(t),
      id,
      always,
    );

  // ── Résumés (tout le catalogue, y compris les matériaux dont le besoin est nul) ──
  const summaries: ProgressionData["summaries"] = {
    ressources: ressources.flatMap((r) => ressourceChips(summaryTotals, r.id, true)),
    ascensions: ascensions.flatMap((a) => ascensionChips(summaryTotals, a.id, true)),
    weaponAscensions: weaponAscensions.flatMap((w) => weaponAscensionChips(summaryTotals, w.id, true)),
    resonatorAscensions: resonatorAscensions.flatMap((r) => resonatorChips(summaryTotals, r.id, true)),
    skillUpgrades: skillUpgrades.flatMap((s) => skillChips(summaryTotals, s.id, true)),
  };

  // ── Cartes ─────────────────────────────────────────────────────────────
  const characterCards: PlanCard[] = characterNeeds.map(({ uc, character: c, totals }) => ({
    id: c.id,
    name: c.name,
    image: c.image,
    active: uc.active,
    rarity: c.rarity,
    element: c.element?.name ?? null,
    weaponType: c.weaponType?.name ?? null,
    releaseDate: c.releaseDate.getTime(),
    icons: [c.element, c.weaponType]
      .filter((x): x is NonNullable<typeof x> => x != null)
      .map((x) => ({ name: x.name, image: x.image })),
    chips: [
      ...resonatorChips(totals, c.resonatorAscensionId),
      ...ressourceChips(totals, c.ressourceId),
      ...ascensionChips(totals, c.ascensionId),
      ...weaponAscensionChips(totals, c.weaponAscensionId),
      ...skillChips(totals, c.skillUpgradeId),
    ],
    details: [
      ["Niveau", `${uc.minLevel} → ${uc.maxLevel}`],
      ["Attaque normale", `${uc.minNormalAttackLevel} → ${uc.maxNormalAttackLevel}`],
      ["Compétence de résonance", `${uc.minResonanceSkillLevel} → ${uc.maxResonanceSkillLevel}`],
      ["Libération de résonance", `${uc.minResonanceLiberationLevel} → ${uc.maxResonanceLiberationLevel}`],
      ["Circuit de Forte", `${uc.minForteCircuitLevel} → ${uc.maxForteCircuitLevel}`],
      ["Compétence d'intro", `${uc.minIntroSkillLevel} → ${uc.maxIntroSkillLevel}`],
      [
        "Bonus de stats (palier 1)",
        `${countTrue(uc.firstTierTrace1, uc.firstTierTrace2, uc.firstTierTrace3, uc.firstTierTrace4)}/4`,
      ],
      [
        "Bonus de stats (palier 2)",
        `${countTrue(uc.secondTierTrace1, uc.secondTierTrace2, uc.secondTierTrace3, uc.secondTierTrace4)}/4`,
      ],
      ["Compétences inhérentes", `${countTrue(uc.firstInherentSkill, uc.secondInherentSkill)}/2`],
    ],
  }));

  const weaponCards: PlanCard[] = weaponNeeds.map(({ uw, weapon: w, totals }) => ({
    id: w.id,
    name: w.name,
    image: w.image,
    active: uw.active,
    rarity: w.rarity,
    element: null,
    weaponType: w.weaponType?.name ?? null,
    releaseDate: w.releaseDate.getTime(),
    icons: w.weaponType ? [{ name: w.weaponType.name, image: w.weaponType.image }] : [],
    chips: [
      ...ascensionChips(totals, w.ascensionId, true),
      ...weaponAscensionChips(totals, w.weaponAscensionId, true),
    ],
    details: [["Niveau", `${uw.minLevel} → ${uw.maxLevel}`]],
  }));

  // ── Inventaire éditable ────────────────────────────────────────────────
  const inventory: Record<string, InventoryTarget> = {};

  for (const r of ressources) {
    inventory[`ressource:${r.id}`] = {
      kind: "ressource",
      id: r.id,
      entries: [{ field: "quantity", name: r.name, image: r.image, own: ownRessource.get(r.id) ?? 0 }],
    };
  }
  for (const r of resonatorAscensions) {
    inventory[`resonatorAscension:${r.id}`] = {
      kind: "resonatorAscension",
      id: r.id,
      entries: [{ field: "quantity", name: r.name, image: r.image, own: ownResonator.get(r.id) ?? 0 }],
    };
  }
  for (const s of skillUpgrades) {
    inventory[`skillUpgrade:${s.id}`] = {
      kind: "skillUpgrade",
      id: s.id,
      entries: [{ field: "quantity", name: s.name, image: s.image, own: ownSkill.get(s.id) ?? 0 }],
    };
  }
  for (const a of ascensions) {
    const own = ownAscension.get(a.id) ?? [0, 0, 0, 0];
    inventory[`ascension:${a.id}`] = {
      kind: "ascension",
      id: a.id,
      entries: ascensionItems(a).map((item, i) => ({ ...item, own: own[i] })),
    };
  }
  for (const w of weaponAscensions) {
    const own = ownWeaponAscension.get(w.id) ?? [0, 0, 0, 0];
    inventory[`weaponAscension:${w.id}`] = {
      kind: "weaponAscension",
      id: w.id,
      entries: weaponAscensionItems(w).map((item, i) => ({ ...item, own: own[i] })),
    };
  }

  // ── Fenêtres d'ajout / de modification ─────────────────────────────────
  const userCharacterByCharacterId = toMap(userCharacters, (uc) => uc.characterId, (uc) => uc);
  const userWeaponByWeaponId = toMap(userWeapons, (uw) => uw.weaponId, (uw) => uw);

  return {
    summaries,
    characters: characterCards,
    weapons: weaponCards,
    inventory,
    filters: {
      elements: elementList.map(({ id, name, image }) => ({ id, name, image })),
      weaponTypes: weaponTypeList.map(({ id, name, image }) => ({ id, name, image })),
    },
    characterSetups: characters.map((c) => ({
      id: c.id,
      name: c.name,
      image: c.image,
      mainForteImage: c.mainForte?.image ?? null,
      minorForteImage: c.minorForte?.image ?? null,
      inherentSkill1: c.inherentSkill1,
      inherentSkill2: c.inherentSkill2,
      progress: userCharacterByCharacterId.get(c.id) ?? null,
    })),
    weaponSetups: weapons.map((w) => {
      const uw = userWeaponByWeaponId.get(w.id);
      return {
        id: w.id,
        name: w.name,
        image: w.image,
        progress: uw ? { minLevel: uw.minLevel, maxLevel: uw.maxLevel } : null,
      };
    }),
  };
}