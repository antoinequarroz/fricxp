export function formatMinor(amountMinor: number, currency = "CHF"): string {
  return new Intl.NumberFormat("fr-CH", { style: "currency", currency }).format(
    amountMinor / 100,
  );
}

export function currentMonthKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function createIdempotencyKey(prefix: string, now = Date.now()): string {
  return `${prefix}:${now}:${Math.random().toString(36).slice(2, 10)}`;
}
