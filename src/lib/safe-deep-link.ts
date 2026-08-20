export type SafeDestination = "/(app)" | "/(app)/missions" | "/(app)/objectifs";

export function resolveNotificationDeepLink(url: string): SafeDestination {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "fricxp:") return "/(app)";
    const destination = `${parsed.hostname}${parsed.pathname}`
      .replace(/^\/+/, "")
      .replace(/\/+$/, "");
    if (destination === "missions") return "/(app)/missions";
    if (destination === "objectifs") return "/(app)/objectifs";
  } catch {
    // Une destination mal formée revient toujours à l'accueil authentifié.
  }
  return "/(app)";
}
