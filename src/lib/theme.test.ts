import { describe, expect, it } from "vitest";

import { theme } from "./theme";

describe("thème FricXp", () => {
  it("conserve des couleurs distinctes pour la structure, la progression et l'XP", () => {
    expect(
      new Set([theme.nuit[900], theme.menthe[500], theme.xp[500]]).size,
    ).toBe(3);
  });
});
