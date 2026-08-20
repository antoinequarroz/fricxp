import { describe, expect, it } from "vitest";
import { resolveNotificationDeepLink } from "./safe-deep-link";

describe("resolveNotificationDeepLink", () => {
  it("limite les notifications aux missions et objectifs", () => {
    expect(resolveNotificationDeepLink("fricxp://missions")).toBe(
      "/(app)/missions",
    );
    expect(resolveNotificationDeepLink("fricxp://objectifs")).toBe(
      "/(app)/objectifs",
    );
  });

  it("ramene les destinations externes, sensibles ou invalides au dashboard", () => {
    expect(resolveNotificationDeepLink("https://example.com/missions")).toBe(
      "/(app)",
    );
    expect(resolveNotificationDeepLink("fricxp://transactions/secret")).toBe(
      "/(app)",
    );
    expect(resolveNotificationDeepLink("pas une url")).toBe("/(app)");
  });
});
