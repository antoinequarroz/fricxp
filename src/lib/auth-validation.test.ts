import { describe, expect, it } from "vitest";
import {
  authErrorKey,
  validateEmail,
  validatePassword,
  validateSignUp,
} from "./auth-validation";

describe("validation d'authentification", () => {
  it("refuse les e-mails absents ou invalides", () => {
    expect(validateEmail(" ").email).toBe("auth.validation.emailRequis");
    expect(validateEmail("antoine@").email).toBe(
      "auth.validation.emailInvalide",
    );
    expect(validateEmail("antoine@example.com")).toEqual({});
  });

  it("impose un mot de passe d'au moins huit caractères", () => {
    expect(validatePassword("court").password).toBe(
      "auth.validation.motDePasseCourt",
    );
    expect(validatePassword("assez-long")).toEqual({});
  });

  it("valide aussi le nom à l'inscription", () => {
    expect(validateSignUp("", "a@b.ch", "assez-long", true).name).toBe(
      "auth.validation.nomRequis",
    );
    expect(validateSignUp("Antoine", "a@b.ch", "assez-long").age).toBe(
      "auth.validation.ageRequis",
    );
  });

  it("ne révèle pas si un compte existe à la connexion", () => {
    expect(authErrorKey({ code: "USER_NOT_FOUND" })).toBe(
      "auth.erreurs.identifiants",
    );
    expect(authErrorKey({ code: "INVALID_PASSWORD" })).toBe(
      "auth.erreurs.identifiants",
    );
  });
});
