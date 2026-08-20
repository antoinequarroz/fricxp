/**
 * One deterministic curve for every user, based on XP only.
 * Level L starts at `100 * (L - 1)^2` total XP. This makes early progress
 * visible while each subsequent level requires gradually more effort.
 */

export const LEVEL_CURVE_BASE_XP = 100;

export interface LevelProgress {
  level: number;
  totalXp: number;
  levelStartXp: number;
  nextLevelXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  xpRemaining: number;
  progress: number;
}

export function totalXpForLevel(level: number): number {
  if (!Number.isSafeInteger(level) || level < 1) {
    throw new RangeError("level must be a positive safe integer");
  }
  const threshold = LEVEL_CURVE_BASE_XP * (level - 1) ** 2;
  if (!Number.isSafeInteger(threshold))
    throw new RangeError("level is too large");
  return threshold;
}

export function levelForTotalXp(totalXp: number): number {
  assertTotalXp(totalXp);
  return Math.floor(Math.sqrt(totalXp / LEVEL_CURVE_BASE_XP)) + 1;
}

export function getLevelProgress(totalXp: number): LevelProgress {
  assertTotalXp(totalXp);
  const level = levelForTotalXp(totalXp);
  const levelStartXp = totalXpForLevel(level);
  const nextLevelXp = totalXpForLevel(level + 1);
  const xpIntoLevel = totalXp - levelStartXp;
  const xpForNextLevel = nextLevelXp - levelStartXp;
  return {
    level,
    totalXp,
    levelStartXp,
    nextLevelXp,
    xpIntoLevel,
    xpForNextLevel,
    xpRemaining: nextLevelXp - totalXp,
    progress: xpIntoLevel / xpForNextLevel,
  };
}

function assertTotalXp(totalXp: number): void {
  if (!Number.isSafeInteger(totalXp) || totalXp < 0) {
    throw new RangeError("totalXp must be a non-negative safe integer");
  }
}
