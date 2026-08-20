/** Utilities shared by every financial aggregate.
 *
 * Monetary values are integers in the account currency's minor unit (centimes
 * for CHF). Keeping decimals out of the domain prevents rounding drift.
 */

export type MonthKey = `${number}-${number}`;

const MONTH_KEY_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function assertMinorAmount(
  amountMinor: number,
  fieldName = "amountMinor",
): number {
  if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
    throw new RangeError(`${fieldName} must be a positive safe integer`);
  }
  return amountMinor;
}

export function assertNonNegativeMinorAmount(
  amountMinor: number,
  fieldName = "amountMinor",
): number {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) {
    throw new RangeError(`${fieldName} must be a non-negative safe integer`);
  }
  return amountMinor;
}

/** Parse a user-normalized decimal string without passing through a float. */
export function decimalToMinorUnits(value: string, fractionDigits = 2): number {
  if (
    !Number.isInteger(fractionDigits) ||
    fractionDigits < 0 ||
    fractionDigits > 6
  ) {
    throw new RangeError("fractionDigits must be an integer between 0 and 6");
  }

  const match = value.trim().match(/^(\d+)(?:[.,](\d+))?$/);
  if (!match) throw new RangeError("value must be an unsigned decimal number");

  const [, whole, fraction = ""] = match;
  if (fraction.length > fractionDigits) {
    throw new RangeError("value has too many fraction digits");
  }

  const scale = 10 ** fractionDigits;
  const result =
    Number(whole) * scale + Number(fraction.padEnd(fractionDigits, "0"));
  if (!Number.isSafeInteger(result)) throw new RangeError("value is too large");
  return result;
}

export function isMonthKey(value: string): value is MonthKey {
  return MONTH_KEY_PATTERN.test(value);
}

export function assertMonthKey(value: string): MonthKey {
  if (!isMonthKey(value)) throw new RangeError("month must use YYYY-MM");
  return value;
}

export function monthKey(year: number, month: number): MonthKey {
  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new RangeError("year must be between 1 and 9999");
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("month must be between 1 and 12");
  }
  return `${year.toString().padStart(4, "0")}-${month.toString().padStart(2, "0")}` as MonthKey;
}

export function shiftMonth(value: MonthKey, offset: number): MonthKey {
  assertMonthKey(value);
  if (!Number.isInteger(offset))
    throw new RangeError("offset must be an integer");
  const [year, month] = value.split("-").map(Number);
  const absoluteMonth = year * 12 + month - 1 + offset;
  const shiftedYear = Math.floor(absoluteMonth / 12);
  const shiftedMonth = (((absoluteMonth % 12) + 12) % 12) + 1;
  return monthKey(shiftedYear, shiftedMonth);
}

export type BudgetThreshold =
  "sous_50" | "cinquante" | "quatre_vingts" | "atteint";

/** Derive the budget state from confirmed spending; never stores UI state. */
export function calculateBudgetProgress(
  spentMinor: number,
  limitMinor: number,
) {
  assertNonNegativeMinorAmount(spentMinor, "spentMinor");
  assertMinorAmount(limitMinor, "limitMinor");
  const ratio = spentMinor / limitMinor;
  const threshold: BudgetThreshold =
    ratio >= 1
      ? "atteint"
      : ratio >= 0.8
        ? "quatre_vingts"
        : ratio >= 0.5
          ? "cinquante"
          : "sous_50";
  return {
    spentMinor,
    limitMinor,
    remainingMinor: Math.max(0, limitMinor - spentMinor),
    overrunMinor: Math.max(0, spentMinor - limitMinor),
    ratio,
    percentage: Math.round(ratio * 100),
    threshold,
  };
}
