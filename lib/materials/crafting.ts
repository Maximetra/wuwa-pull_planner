/** Ratio de synthèse : 3 objets d'un palier → 1 objet du palier suivant. */
export const CRAFT_RATIO = 3;

export interface SynthesisStep {
  /** Stock disponible à ce palier : possédé + objets crafts à partir du palier inférieur. */
  total: number;
  /** Ce qui manque encore après synthèse (à farmer). */
  missing: number;
  /** Le stock (synthèse comprise) couvre-t-il le besoin ? */
  enough: boolean;
  /** Objets de ce palier obtenus grâce au surplus du palier inférieur (avant plafonnement). */
  surplus: number;
  /** Quantité à crafter à ce palier : c'est le chiffre du badge ⇄ sur les pastilles. */
  craft: number;
}

/**
 * Port de `calculer_synthese(possede, requis)` de l'ancien site Django.
 * Les paliers vont du plus bas au plus haut (lf → ff, ou vert → jaune).
 *
 * Le surplus d'un palier (stock total - besoin) est converti en objets du palier suivant.
 * La quantité à crafter est plafonnée par ce qu'il manque réellement (besoin - possédé).
 */
export function synthesize(
  own: readonly number[],
  need: readonly number[],
  ratio: number = CRAFT_RATIO,
): SynthesisStep[] {
  const steps: SynthesisStep[] = [];
  let virtualSurplus = 0;

  for (let i = 0; i < own.length; i++) {
    const owned = own[i];
    const required = need[i];

    const total = owned + virtualSurplus;
    const trulyMissing = Math.max(0, required - owned);
    const craft = trulyMissing > 0 ? Math.min(trulyMissing, virtualSurplus) : 0;
    const missing = Math.max(0, required - total);

    const rest = total - required;
    const previousSurplus = virtualSurplus;
    virtualSurplus = rest > 0 ? Math.floor(rest / ratio) : 0;

    steps.push({
      total,
      missing,
      enough: total >= required,
      surplus: previousSurplus,
      craft,
    });
  }

  return steps;
}
