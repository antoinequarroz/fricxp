export function parseMontantMineur(value: string): number | null {
  const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
  if (!normalized || !/^\d+(\.\d{0,2})?$/.test(normalized)) return null;
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) return null;
  const minor = Math.round(amount * 100);
  return Number.isSafeInteger(minor) ? minor : null;
}

export function formatMontantSaisie(minor?: number): string {
  if (minor === undefined) return "";
  return (minor / 100).toFixed(2).replace(".", ",");
}

export function validateMontant(
  value: string,
  { optional = false, positive = false } = {},
): string | undefined {
  if (optional && !value.trim()) return undefined;
  const minor = parseMontantMineur(value);
  if (minor === null) return "finance.validation.montant";
  if (positive && minor === 0) return "finance.validation.montantPositif";
  return undefined;
}
