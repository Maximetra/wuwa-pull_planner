import { describe, expect, it } from "vitest";
import { synthesize } from "./crafting";

const craft = (own: number[], need: number[]) => synthesize(own, need).map((s) => s.craft);
const missing = (own: number[], need: number[]) => synthesize(own, need).map((s) => s.missing);

describe("synthesize (port de calculer_synthese)", () => {
  it("le surplus du palier inférieur est converti pour couvrir le palier suivant", () => {
    const own = [40, 0, 0, 0];
    const need = [10, 5, 0, 0];
    expect(craft(own, need)).toEqual([0, 5, 0, 0]);
    expect(missing(own, need)).toEqual([0, 0, 0, 0]);
    expect(synthesize(own, need).map((s) => s.surplus)).toEqual([0, 10, 1, 0]);
  });

  it("sans surplus, rien n'est crafté et tout manque", () => {
    const own = [4, 0, 0, 0];
    const need = [4, 4, 4, 4];
    expect(craft(own, need)).toEqual([0, 0, 0, 0]);
    expect(missing(own, need)).toEqual([0, 4, 4, 4]);
  });

  it("conversion partielle : le craft est plafonné par le surplus disponible", () => {
    const own = [22, 3, 0, 0];
    const need = [10, 10, 0, 0];
    expect(craft(own, need)).toEqual([0, 4, 0, 0]);
    expect(missing(own, need)).toEqual([0, 3, 0, 0]);
  });

  it("le craft est plafonné par ce qui manque réellement", () => {
    const own = [30, 8, 0, 0];
    const need = [0, 10, 0, 0];
    expect(craft(own, need)).toEqual([0, 2, 0, 0]);
  });

  it("un manque au palier bas bloque les conversions", () => {
    const own = [5, 0, 0, 0];
    const need = [10, 3, 0, 0];
    expect(craft(own, need)).toEqual([0, 0, 0, 0]);
    expect(missing(own, need)).toEqual([5, 3, 0, 0]);
  });
});
