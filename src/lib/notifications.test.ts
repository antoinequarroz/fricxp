import { describe, expect, it } from "vitest";
import { SAFE_NOTIFICATION_COPY } from "./notification-content";

describe("contenu des notifications", () => {
  it("ne contient aucune donnee financiere", () => {
    const content = JSON.stringify(SAFE_NOTIFICATION_COPY);
    expect(content).not.toMatch(
      /\d+[.,]?\d*\s?(CHF|€|EUR)|montant|transaction|patrimoine|catégorie/i,
    );
  });

  it("ne propose que des liens profonds autorises", () => {
    expect(
      Object.values(SAFE_NOTIFICATION_COPY).map((item) => item.url),
    ).toEqual([
      "fricxp://objectifs",
      "fricxp://missions",
      "fricxp://objectifs",
    ]);
  });
});
