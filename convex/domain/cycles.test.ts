import { describe, expect, it } from "vitest";

import { cycleKeyAt, isoWeekCycleKey, missionRewardKey } from "./cycles";

describe("mission cycles", () => {
  it("uses the account timezone for daily and monthly cycles", () => {
    const instant = Date.parse("2026-08-31T22:30:00.000Z");
    expect(cycleKeyAt(instant, "Europe/Zurich", "daily")).toBe("2026-09-01");
    expect(cycleKeyAt(instant, "Europe/Zurich", "monthly")).toBe("2026-09");
    expect(cycleKeyAt(instant, "America/New_York", "monthly")).toBe("2026-08");
  });

  it("uses ISO weeks across calendar-year boundaries", () => {
    expect(isoWeekCycleKey({ year: 2021, month: 1, day: 1 })).toBe("2020-W53");
    expect(isoWeekCycleKey({ year: 2026, month: 8, day: 20 })).toBe("2026-W34");
  });

  it("builds a stable idempotency key per mission and cycle", () => {
    expect(missionRewardKey("save-200", "2026-08")).toBe("save-200:2026-08");
  });

  it("rejects invalid calendar dates and time zones", () => {
    expect(() => isoWeekCycleKey({ year: 2026, month: 2, day: 30 })).toThrow(
      RangeError,
    );
    expect(() => cycleKeyAt(0, "Mars/Olympus", "daily")).toThrow();
  });
});
