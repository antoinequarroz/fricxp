import { describe, expect, it } from "vitest";
import {
  bornerProgression,
  calculerEtatMission,
  streakDepuisSemaines,
  xpAttribuableAujourdHui,
} from "./regles";

describe("règles de gamification", () => {
  it("borne la progression et termine positivement les cycles expirés", () => {
    expect(bornerProgression(12, 10)).toBe(10);
    expect(
      calculerEtatMission({
        progression: 2,
        cible: 3,
        echeanceLe: 100,
        maintenant: 100,
      }),
    ).toBe("terminee_cycle");
    expect(
      calculerEtatMission({
        progression: 3,
        cible: 3,
        echeanceLe: 100,
        maintenant: 100,
      }),
    ).toBe("accomplie");
  });

  it("applique le plafond quotidien sans fractionner une récompense", () => {
    expect(
      xpAttribuableAujourdHui({
        xpRecompense: 20,
        xpQuotidienDejaAttribue: 10,
      }),
    ).toBe(true);
    expect(
      xpAttribuableAujourdHui({
        xpRecompense: 20,
        xpQuotidienDejaAttribue: 20,
      }),
    ).toBe(false);
  });

  it("calcule un streak ISO à travers un changement d’année", () => {
    expect(
      streakDepuisSemaines(
        ["2025-W52", "2026-W01", "2026-W02", "2026-W04"],
        "2026-W05",
      ),
    ).toEqual({ courant: 1, meilleur: 3, activeCetteSemaine: false });
  });

  it("inclut la semaine courante lorsqu’elle est active", () => {
    expect(
      streakDepuisSemaines(["2026-W32", "2026-W33", "2026-W34"], "2026-W34"),
    ).toEqual({ courant: 3, meilleur: 3, activeCetteSemaine: true });
  });
});
