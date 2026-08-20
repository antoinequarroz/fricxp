import { describe, expect, it } from "vitest";
import {
  calculerTauxEpargne,
  completerHistorique,
  moisPrecedents,
} from "./dashboard";

describe("agrégats du dashboard", () => {
  it("calcule un taux explicable à partir des montants mineurs", () => {
    expect(
      calculerTauxEpargne({
        mois: "2026-08",
        revenusMineurs: 400_000,
        depensesMineures: 300_000,
      }),
    ).toBe(25);
    expect(
      calculerTauxEpargne({
        mois: "2026-08",
        revenusMineurs: 0,
        depensesMineures: 10_000,
      }),
    ).toBeNull();
  });

  it("complète les mois absents sans inventer de transactions", () => {
    expect(
      completerHistorique(
        ["2026-07", "2026-08"],
        [{ mois: "2026-08", revenusMineurs: 10_000, depensesMineures: 2_000 }],
      ),
    ).toEqual([
      { mois: "2026-07", revenusMineurs: 0, depensesMineures: 0 },
      { mois: "2026-08", revenusMineurs: 10_000, depensesMineures: 2_000 },
    ]);
  });

  it("gère le changement d'année", () => {
    expect(moisPrecedents("2026-02", 4)).toEqual([
      "2025-11",
      "2025-12",
      "2026-01",
      "2026-02",
    ]);
  });
});
