import { describe, expect, it } from "vitest";
import { allowedAnalyticsEvents, formatTechnicalSupportInfo } from "./support";

describe("support minimal", () => {
  it("ne formate que les quatre champs techniques autorises", () => {
    const value = formatTechnicalSupportInfo({
      technicalId: "fx-ab12",
      appVersion: "1.0.0",
      platform: "ios",
      osVersion: "18",
    });
    expect(value).toBe("ID: fx-ab12\nApp: 1.0.0\nPlateforme: ios\nSystème: 18");
    expect(value).not.toMatch(/CHF|email|transaction|montant/i);
  });

  it("garde une liste fermee d'evenements produit", () => {
    expect(allowedAnalyticsEvents).toEqual([
      "onboarding_started",
      "onboarding_completed",
      "mission_viewed",
      "mission_completed",
      "subscription_activated",
    ]);
  });
});
