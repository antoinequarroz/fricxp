import { describe, expect, it } from "vitest";
import { formaterEcheance, pourcentageProgression } from "./format";

describe("présentation de la gamification", () => {
  it("borne les jauges entre zéro et cent", () => {
    expect(pourcentageProgression(-2, 10)).toBe(0);
    expect(pourcentageProgression(4, 10)).toBe(40);
    expect(pourcentageProgression(12, 10)).toBe(100);
    expect(pourcentageProgression(2, 0)).toBe(0);
  });

  it("formate une échéance sans dépendre du fuseau de la machine", () => {
    expect(formaterEcheance(Date.UTC(2026, 7, 20, 12), "fr-CH")).toContain(
      "20 août 2026",
    );
  });
});
