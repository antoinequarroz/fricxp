import { describe, expect, it } from "vitest";
import { rendreEmailAuthentification } from "./templates";

describe("rendreEmailAuthentification", () => {
  const url = "https://app.fricxp.ch/auth/action?token=secret";

  it.each([
    "verification",
    "reinitialisation",
    "changement_adresse_actuelle",
    "changement_adresse_nouvelle",
  ] as const)("rend les versions HTML et texte pour %s", (type) => {
    const email = rendreEmailAuthentification({ type, urlAction: url });

    expect(email.sujet).toContain("FricXp");
    expect(email.html).toContain("<!doctype html>");
    expect(email.html).toContain(url.replace("&", "&amp;"));
    expect(email.texte).toContain(url);
    expect(email.texte).toContain("usage unique");
  });

  it("échappe les variables dans le HTML", () => {
    const email = rendreEmailAuthentification({
      type: "changement_adresse_actuelle",
      urlAction: "https://app.fricxp.ch/a?x=1&y=%22test%22",
      nouvelleAdresse: 'personne+<script>"@example.com',
    });

    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.html).toContain("&amp;y=");
    expect(email.texte).toContain('personne+<script>"@example.com');
  });

  it("reste utile sans nouvelle adresse facultative", () => {
    const email = rendreEmailAuthentification({
      type: "changement_adresse_actuelle",
      urlAction: url,
    });

    expect(email.html).toContain("adresse e-mail de ton compte");
    expect(email.html).not.toContain("undefined");
    expect(email.texte).not.toContain("undefined");
  });
});
