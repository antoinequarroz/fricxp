import { describe, expect, it } from "vitest";
import {
  formatMontantSaisie,
  parseMontantMineur,
  validateMontant,
} from "./money";

describe("montants financiers", () => {
  it("convertit sans flottants vers les centimes", () => {
    expect(parseMontantMineur("1 234,56")).toBe(123456);
    expect(parseMontantMineur("0")).toBe(0);
  });

  it("refuse les valeurs ambiguës", () => {
    expect(parseMontantMineur("12,345")).toBeNull();
    expect(parseMontantMineur("-2")).toBeNull();
  });

  it("permet un champ facultatif vide", () => {
    expect(validateMontant("", { optional: true })).toBeUndefined();
    expect(validateMontant("0", { positive: true })).toBe(
      "finance.validation.montantPositif",
    );
  });

  it("formate une valeur backend pour l'édition", () => {
    expect(formatMontantSaisie(123456)).toBe("1234,56");
  });
});
