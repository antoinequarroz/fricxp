import { describe, expect, it } from "vitest";

import {
  getLevelProgress,
  levelForTotalXp,
  totalXpForLevel,
} from "./levelCurve";

describe("Financial Level curve", () => {
  it("uses a progressive shared threshold curve", () => {
    expect(totalXpForLevel(1)).toBe(0);
    expect(totalXpForLevel(2)).toBe(100);
    expect(totalXpForLevel(3)).toBe(400);
    expect(totalXpForLevel(4)).toBe(900);
  });

  it("changes level exactly at a threshold", () => {
    expect(levelForTotalXp(399)).toBe(2);
    expect(levelForTotalXp(400)).toBe(3);
  });

  it("describes progress toward the next level", () => {
    expect(getLevelProgress(250)).toEqual({
      level: 2,
      totalXp: 250,
      levelStartXp: 100,
      nextLevelXp: 400,
      xpIntoLevel: 150,
      xpForNextLevel: 300,
      xpRemaining: 150,
      progress: 0.5,
    });
  });

  it("rejects negative or fractional XP", () => {
    expect(() => levelForTotalXp(-1)).toThrow(RangeError);
    expect(() => levelForTotalXp(2.5)).toThrow(RangeError);
  });
});
