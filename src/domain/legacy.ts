import { localDayKey } from "./hydration";

/** AsyncStorage key used by version 1.0 (`{ date, goal, entries: number[] }`). */
export const LEGACY_KEY = "@water_tracker";

export type LegacyData = { date?: unknown; goal?: unknown; entries?: unknown };

export type LegacyImport = { goalMl?: number; legacyTodayMl: number[] };

/**
 * Converts 1.0 data into the payload for `HydrationCore.initialize`.
 * 1.0 kept only today's entries, keyed by the UTC date (toISOString), so the
 * saved day matches either today's UTC or local date. Anything else is an old
 * day that 1.0 itself would have discarded; the goal is kept regardless.
 */
export function legacyToImport(raw: string | null, now: Date = new Date()): LegacyImport | null {
  if (raw == null) return null;
  let data: LegacyData;
  try {
    data = JSON.parse(raw) as LegacyData;
  } catch {
    return null;
  }
  if (data == null || typeof data !== "object") return null;

  const goal = typeof data.goal === "number" && data.goal > 0 ? Math.round(data.goal) : undefined;
  const entries = Array.isArray(data.entries)
    ? data.entries.filter((n): n is number => typeof n === "number" && n > 0).map(Math.round)
    : [];
  const utcToday = now.toISOString().slice(0, 10);
  const isToday = data.date === utcToday || data.date === localDayKey(now);

  return { goalMl: goal, legacyTodayMl: isToday ? entries : [] };
}
