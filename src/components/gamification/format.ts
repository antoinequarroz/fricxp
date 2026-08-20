export function pourcentageProgression(actuel: number, cible: number): number {
  if (!Number.isFinite(actuel) || actuel < 0) return 0;
  if (!Number.isFinite(cible) || cible <= 0) return 0;
  return Math.round(Math.min(1, actuel / cible) * 100);
}

export function formaterEcheance(timestamp: number, locale = "fr-CH"): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(timestamp));
}
