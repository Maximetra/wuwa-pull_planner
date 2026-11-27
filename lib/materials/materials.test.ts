import { describe, expect, it } from "vitest";
import { getCharacterNeededMaterials } from "./character";
import { emptyTotals, mergeTotals } from "./totals";
import type { CharacterMaterialIds, CharacterProgress } from "./types";
import { getWeaponNeededMaterials } from "./weapon";

const ids: CharacterMaterialIds = {
  ressourceId: 1,
  ascensionId: 2,
  weaponAscensionId: 3,
  resonatorAscensionId: 4,
  skillUpgradeId: 5,
};

const baseProgress: CharacterProgress = {
  minLevel: 1,
  maxLevel: 1,
  minNormalAttackLevel: 1,
  maxNormalAttackLevel: 1,
  minResonanceSkillLevel: 1,
  maxResonanceSkillLevel: 1,
  minResonanceLiberationLevel: 1,
  maxResonanceLiberationLevel: 1,
  minForteCircuitLevel: 1,
  maxForteCircuitLevel: 1,
  minIntroSkillLevel: 1,
  maxIntroSkillLevel: 1,
  firstTierTrace1: false,
  firstTierTrace2: false,
  firstTierTrace3: false,
  firstTierTrace4: false,
  secondTierTrace1: false,
  secondTierTrace2: false,
  secondTierTrace3: false,
  secondTierTrace4: false,
  firstInherentSkill: false,
  secondInherentSkill: false,
};

describe("getCharacterNeededMaterials", () => {
  it("ne demande rien quand rien n'est à améliorer", () => {
    expect(getCharacterNeededMaterials(baseProgress, ids)).toEqual(emptyTotals());
  });

  it("niveaux 1 → 90 : les quatre paliers sont payés", () => {
    const t = getCharacterNeededMaterials({ ...baseProgress, maxLevel: 90 }, ids);
    expect(t.ascension[2]).toEqual({ lf: 4, mf: 12, hf: 12, ff: 4 });
    expect(t.resonatorAscension[4]).toBe(46);
    expect(t.ressource[1]).toBe(60);
    expect(t.weaponAscension).toEqual({});
    expect(t.skillUpgrade).toEqual({});
  });

  it("niveaux 20 → 40 : seul le palier 20 compte", () => {
    const t = getCharacterNeededMaterials(
      { ...baseProgress, minLevel: 20, maxLevel: 40 },
      ids,
    );
    expect(t.ascension[2]).toEqual({ lf: 4, mf: 0, hf: 0, ff: 0 });
    expect(t.ressource).toEqual({});
  });

  it("un personnage au niveau 21 ne repaie pas le palier 20", () => {
    const t = getCharacterNeededMaterials(
      { ...baseProgress, minLevel: 21, maxLevel: 40 },
      ids,
    );
    expect(t).toEqual(emptyTotals());
  });

  it("une compétence 1 → 10", () => {
    const t = getCharacterNeededMaterials(
      { ...baseProgress, maxNormalAttackLevel: 10 },
      ids,
    );
    expect(t.ascension[2]).toEqual({ lf: 5, mf: 5, hf: 5, ff: 9 });
    expect(t.weaponAscension[3]).toEqual({ green: 5, blue: 5, purple: 8, yellow: 11 });
    expect(t.skillUpgrade[5]).toBe(4);
  });

  it("les cinq compétences 1 → 10", () => {
    const t = getCharacterNeededMaterials(
      {
        ...baseProgress,
        maxNormalAttackLevel: 10,
        maxResonanceSkillLevel: 10,
        maxResonanceLiberationLevel: 10,
        maxForteCircuitLevel: 10,
        maxIntroSkillLevel: 10,
      },
      ids,
    );
    expect(t.ascension[2]).toEqual({ lf: 25, mf: 25, hf: 25, ff: 45 });
    expect(t.weaponAscension[3]).toEqual({ green: 25, blue: 25, purple: 40, yellow: 55 });
    expect(t.skillUpgrade[5]).toBe(20);
  });

  it("traces et compétences inhérentes", () => {
    const t = getCharacterNeededMaterials(
      {
        ...baseProgress,
        firstTierTrace1: true,
        firstTierTrace2: true,
        secondTierTrace1: true,
        firstInherentSkill: true,
      },
      ids,
    );
    expect(t.ascension[2]).toEqual({ lf: 0, mf: 3, hf: 6, ff: 3 });
    expect(t.weaponAscension[3]).toEqual({ green: 0, blue: 3, purple: 6, yellow: 3 });
    expect(t.skillUpgrade[5]).toBe(2);
  });

  it("ignore les ids absents du catalogue", () => {
    const noIds: CharacterMaterialIds = {
      ressourceId: null,
      ascensionId: null,
      weaponAscensionId: null,
      resonatorAscensionId: null,
      skillUpgradeId: null,
    };
    const t = getCharacterNeededMaterials(
      { ...baseProgress, maxLevel: 90, maxNormalAttackLevel: 10 },
      noIds,
    );
    expect(t).toEqual(emptyTotals());
  });
});

describe("getWeaponNeededMaterials", () => {
  const weapon = { ascensionId: 20, weaponAscensionId: 30 };

  it("niveaux 1 → 90", () => {
    const t = getWeaponNeededMaterials({ minLevel: 1, maxLevel: 90, active: true }, weapon);
    expect(t.ascension[20]).toEqual({ lf: 6, mf: 6, hf: 10, ff: 12 });
    expect(t.weaponAscension[30]).toEqual({ green: 6, blue: 8, purple: 6, yellow: 20 });
  });

  it("niveaux 40 → 60 : seuls les paliers 50 et 60 comptent", () => {
    const t = getWeaponNeededMaterials({ minLevel: 40, maxLevel: 60, active: true }, weapon);
    expect(t.ascension[20]).toEqual({ lf: 0, mf: 0, hf: 10, ff: 0 });
    expect(t.weaponAscension[30]).toEqual({ green: 0, blue: 8, purple: 6, yellow: 0 });
  });

  it("une arme inactive renvoie des zéros", () => {
    const t = getWeaponNeededMaterials({ minLevel: 1, maxLevel: 90, active: false }, weapon);
    expect(t.ascension[20]).toEqual({ lf: 0, mf: 0, hf: 0, ff: 0 });
    expect(t.weaponAscension[30]).toEqual({ green: 0, blue: 0, purple: 0, yellow: 0 });
  });

  it("une arme sans progression renvoie des zéros", () => {
    const t = getWeaponNeededMaterials({ minLevel: 50, maxLevel: 50, active: true }, weapon);
    expect(t.ascension[20]).toEqual({ lf: 0, mf: 0, hf: 0, ff: 0 });
  });
});

describe("mergeTotals", () => {
  it("additionne les besoins de plusieurs personnages et armes", () => {
    const character = getCharacterNeededMaterials(
      { ...baseProgress, minLevel: 20, maxLevel: 40 },
      ids,
    );
    const weapon = getWeaponNeededMaterials(
      { minLevel: 1, maxLevel: 20, active: true },
      { ascensionId: 2, weaponAscensionId: 30 },
    );
    const merged = mergeTotals(character, character, weapon);
    // 2 × 4 (personnages) + 6 (arme), même id d'ascension
    expect(merged.ascension[2]?.lf).toBe(14);
    expect(merged.weaponAscension[30]).toEqual({ green: 0, blue: 0, purple: 0, yellow: 0 });
  });
});
