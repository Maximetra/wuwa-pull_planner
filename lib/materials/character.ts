import {
  CHARACTER_STEPS,
  FIRST_INHERENT_SKILL_COST,
  FIRST_TIER_TRACE_COST,
  SECOND_INHERENT_SKILL_COST,
  SECOND_TIER_TRACE_COST,
  SKILL_STEPS,
} from "./constants";
import {
  addCount,
  addQuantity,
  emptyAscensionCounts,
  emptyTotals,
  emptyWeaponAscensionCounts,
} from "./totals";
import {
  ASCENSION_TIERS,
  WEAPON_COLORS,
  type CharacterMaterialIds,
  type CharacterProgress,
  type MaterialCost,
  type MaterialTotals,
} from "./types";

/**
 * Matériaux nécessaires pour amener un personnage de son niveau actuel (min*)
 * à son niveau visé (max*). Port de UserCharacter.get_needed_materials().
 *
 * Comme sous Django, `active` n'est pas pris en compte ici : c'est à l'appelant
 * de filtrer les personnages inactifs.
 */
export function getCharacterNeededMaterials(
  progress: CharacterProgress,
  character: CharacterMaterialIds,
): MaterialTotals {
  const totals = emptyTotals();

  const apply = (cost: MaterialCost) => {
    for (const tier of ASCENSION_TIERS) {
      addCount(totals.ascension, character.ascensionId, tier, cost[tier] ?? 0, emptyAscensionCounts);
    }
    for (const color of WEAPON_COLORS) {
      addCount(
        totals.weaponAscension,
        character.weaponAscensionId,
        color,
        cost[color] ?? 0,
        emptyWeaponAscensionCounts,
      );
    }
    addQuantity(totals.resonatorAscension, character.resonatorAscensionId, cost.ra ?? 0);
    addQuantity(totals.ressource, character.ressourceId, cost.res ?? 0);
    addQuantity(totals.skillUpgrade, character.skillUpgradeId, cost.su ?? 0);
  };

  // Niveaux du personnage : on paie le palier si min <= palier < max
  for (const [stepLevel, cost] of CHARACTER_STEPS) {
    if (progress.minLevel <= stepLevel && stepLevel < progress.maxLevel) apply(cost);
  }

  // Compétences : on paie le niveau si min < niveau <= max
  const skillRanges: ReadonlyArray<readonly [current: number, target: number]> = [
    [progress.minNormalAttackLevel, progress.maxNormalAttackLevel],
    [progress.minResonanceSkillLevel, progress.maxResonanceSkillLevel],
    [progress.minResonanceLiberationLevel, progress.maxResonanceLiberationLevel],
    [progress.minForteCircuitLevel, progress.maxForteCircuitLevel],
    [progress.minIntroSkillLevel, progress.maxIntroSkillLevel],
  ];

  for (const [current, target] of skillRanges) {
    for (const [level, cost] of SKILL_STEPS) {
      if (current < level && level <= target) apply(cost);
    }
  }

  // Traces
  const firstTierTraces = [
    progress.firstTierTrace1,
    progress.firstTierTrace2,
    progress.firstTierTrace3,
    progress.firstTierTrace4,
  ];
  const secondTierTraces = [
    progress.secondTierTrace1,
    progress.secondTierTrace2,
    progress.secondTierTrace3,
    progress.secondTierTrace4,
  ];
  for (const owned of firstTierTraces) if (owned) apply(FIRST_TIER_TRACE_COST);
  for (const owned of secondTierTraces) if (owned) apply(SECOND_TIER_TRACE_COST);

  // Compétences inhérentes
  if (progress.firstInherentSkill) apply(FIRST_INHERENT_SKILL_COST);
  if (progress.secondInherentSkill) apply(SECOND_INHERENT_SKILL_COST);

  return totals;
}
