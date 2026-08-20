/** Calendar cycle identifiers. Daily, weekly and monthly missions are grouped
 * in the account time zone; a week starts on Monday (ISO-8601 convention).
 */

export type DailyCycleKey = `${number}-${number}-${number}`;
export type WeeklyCycleKey = `${number}-W${number}`;
export type MonthlyCycleKey = `${number}-${number}`;

export type MissionCadence = "daily" | "weekly" | "monthly";

export const DAILY_MISSION_XP = { min: 10, max: 30 } as const;
export const MONTHLY_MISSION_XP = { min: 100, max: 500 } as const;
export const MAX_MONTHLY_MISSIONS = 3;

interface CalendarDate {
  year: number;
  month: number;
  day: number;
}

export function cycleKeyAt(
  timestampMs: number,
  timeZone: string,
  cadence: MissionCadence,
): DailyCycleKey | WeeklyCycleKey | MonthlyCycleKey {
  const date = calendarDateAt(timestampMs, timeZone);
  if (cadence === "daily") return dailyCycleKey(date);
  if (cadence === "monthly") return monthlyCycleKey(date);
  return isoWeekCycleKey(date);
}

export function dailyCycleKey(date: CalendarDate): DailyCycleKey {
  validateDate(date);
  return `${padYear(date.year)}-${pad2(date.month)}-${pad2(date.day)}` as DailyCycleKey;
}

export function monthlyCycleKey(date: CalendarDate): MonthlyCycleKey {
  validateDate(date);
  return `${padYear(date.year)}-${pad2(date.month)}` as MonthlyCycleKey;
}

export function isoWeekCycleKey(date: CalendarDate): WeeklyCycleKey {
  validateDate(date);
  const current = Date.UTC(date.year, date.month - 1, date.day);
  const isoDay = new Date(current).getUTCDay() || 7;
  const thursday = new Date(current + (4 - isoDay) * 86_400_000);
  const isoYear = thursday.getUTCFullYear();
  const firstThursday = Date.UTC(isoYear, 0, 4);
  const firstIsoDay = new Date(firstThursday).getUTCDay() || 7;
  const weekOneThursday = firstThursday + (4 - firstIsoDay) * 86_400_000;
  const week =
    1 + Math.round((thursday.getTime() - weekOneThursday) / 604_800_000);
  return `${padYear(isoYear)}-W${pad2(week)}` as WeeklyCycleKey;
}

export function missionRewardKey(missionId: string, cycleKey: string): string {
  if (missionId.length === 0 || cycleKey.length === 0) {
    throw new RangeError("missionId and cycleKey are required");
  }
  return `${missionId}:${cycleKey}`;
}

function calendarDateAt(timestampMs: number, timeZone: string): CalendarDate {
  if (!Number.isFinite(timestampMs))
    throw new RangeError("timestampMs must be finite");
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date(timestampMs));
  const read = (type: Intl.DateTimeFormatPartTypes): number => {
    const value = parts.find((part) => part.type === type)?.value;
    if (value === undefined) throw new RangeError(`missing ${type}`);
    return Number(value);
  };
  return { year: read("year"), month: read("month"), day: read("day") };
}

function validateDate(date: CalendarDate): void {
  const candidate = new Date(Date.UTC(date.year, date.month - 1, date.day));
  if (
    !Number.isInteger(date.year) ||
    date.year < 1 ||
    date.year > 9999 ||
    candidate.getUTCFullYear() !== date.year ||
    candidate.getUTCMonth() !== date.month - 1 ||
    candidate.getUTCDate() !== date.day
  ) {
    throw new RangeError("date must be a valid calendar date");
  }
}

const pad2 = (value: number): string => value.toString().padStart(2, "0");
const padYear = (value: number): string => value.toString().padStart(4, "0");
