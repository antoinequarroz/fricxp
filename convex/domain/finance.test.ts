import { describe, expect, it } from "vitest";

import {
  assertMinorAmount,
  calculateBudgetProgress,
  decimalToMinorUnits,
  isMonthKey,
  monthKey,
  shiftMonth,
} from "./finance";

describe("financial amounts", () => {
  it("only accepts positive integer minor units", () => {
    expect(assertMinorAmount(1)).toBe(1);
    expect(() => assertMinorAmount(0)).toThrow(RangeError);
    expect(() => assertMinorAmount(1.5)).toThrow(RangeError);
  });

  it("parses decimals exactly into minor units", () => {
    expect(decimalToMinorUnits("145.20")).toBe(14_520);
    expect(decimalToMinorUnits("200,5")).toBe(20_050);
    expect(() => decimalToMinorUnits("1.005")).toThrow(RangeError);
  });
});

describe("budget progress", () => {
  it.each([
    [4_999, "sous_50"],
    [5_000, "cinquante"],
    [8_000, "quatre_vingts"],
    [10_000, "atteint"],
    [12_000, "atteint"],
  ] as const)(
    "classifies %i minor units at the expected threshold",
    (spent, threshold) => {
      expect(calculateBudgetProgress(spent, 10_000).threshold).toBe(threshold);
    },
  );

  it("reports an overrun without producing a negative remainder", () => {
    expect(calculateBudgetProgress(12_000, 10_000)).toMatchObject({
      remainingMinor: 0,
      overrunMinor: 2_000,
      percentage: 120,
    });
  });
});

describe("financial months", () => {
  it("creates and validates canonical month keys", () => {
    expect(monthKey(2026, 8)).toBe("2026-08");
    expect(isMonthKey("2026-08")).toBe(true);
    expect(isMonthKey("2026-8")).toBe(false);
  });

  it("shifts across year boundaries", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
});
