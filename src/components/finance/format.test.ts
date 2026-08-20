import { describe, expect, it } from "vitest";

import { createIdempotencyKey, currentMonthKey, formatMinor } from "./format";

describe("finance display helpers", () => {
  it("formats integer minor units without rounding the domain value", () => {
    expect(formatMinor(14_520)).toContain("145.20");
    expect(formatMinor(14_520)).toContain("CHF");
  });

  it("creates a local month key", () => {
    expect(currentMonthKey(new Date(2026, 7, 20))).toBe("2026-08");
  });

  it("creates distinct retry-safe client keys", () => {
    expect(createIdempotencyKey("transaction", 123)).toMatch(
      /^transaction:123:[a-z0-9]+$/,
    );
  });
});
