export type AuthFieldErrors = Partial<
  Record<"name" | "email" | "password" | "age", string>
>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): AuthFieldErrors {
  const value = email.trim();
  if (!value) return { email: "auth.validation.emailRequis" };
  if (!EMAIL_PATTERN.test(value))
    return { email: "auth.validation.emailInvalide" };
  return {};
}

export function validatePassword(password: string): AuthFieldErrors {
  if (!password) return { password: "auth.validation.motDePasseRequis" };
  if (password.length < 8)
    return { password: "auth.validation.motDePasseCourt" };
  return {};
}

export function validateSignIn(email: string, password: string) {
  return { ...validateEmail(email), ...validatePassword(password) };
}

export function validateSignUp(
  name: string,
  email: string,
  password: string,
  isAdult = false,
) {
  return {
    ...(!name.trim() ? { name: "auth.validation.nomRequis" } : {}),
    ...validateEmail(email),
    ...validatePassword(password),
    ...(!isAdult ? { age: "auth.validation.ageRequis" } : {}),
  } satisfies AuthFieldErrors;
}

export function authErrorKey(error: unknown): string {
  if (!error || typeof error !== "object") return "auth.erreurs.inconnue";
  const candidate = error as { code?: string; status?: number };
  if (candidate.status === 429) return "auth.erreurs.tropDeTentatives";
  switch (candidate.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "INVALID_PASSWORD":
    case "USER_NOT_FOUND":
      return "auth.erreurs.identifiants";
    case "EMAIL_NOT_VERIFIED":
      return "auth.erreurs.emailNonVerifie";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "auth.erreurs.compteExistant";
    default:
      return "auth.erreurs.inconnue";
  }
}
