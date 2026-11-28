import type { HistoryDay, Unit } from "../../modules/hydration-core";

export const ML_PER_KG = 35;
export const ML_PER_OZ = 29.5735;
export const KG_PER_LB = 0.45359237;
export const MIN_GOAL_ML = 500;
export const MAX_GOAL_ML = 6000;
export const ACHIEVEMENTS = [3, 7, 14, 30] as const;
export const CHALLENGE_DAYS = 30;

/** Cup sizes offered per unit (stored in ml). oz values are whole ounces. */
export const CUP_OPTIONS_ML = [150, 200, 250, 300, 350, 400, 500];
export const CUP_OPTIONS_OZ = [237, 355, 473, 591, 710]; // 8, 12, 16, 20, 24 oz
export const DEFAULT_CUP_OZ_ML = 237; // 8 oz

/** Default unit for a new user: US customary for the US, metric elsewhere. */
export function defaultUnit(region: string | null): Unit {
  return region === "US" ? "oz" : "ml";
}

/** Quick-add amounts: the user's cup plus two larger common sizes. */
export function quickAmounts(cupMl: number, unit: Unit): number[] {
  const extra = unit === "oz" ? [473, 710] : [500, 750];
  return Array.from(new Set([cupMl, ...extra])).sort((a, b) => a - b).slice(0, 3);
}

/** Daily goal from weight: 35 ml/kg, rounded to 50 ml, clamped to a sane range. */
export function goalFromWeight(weightKg: number): number {
  const raw = weightKg * ML_PER_KG;
  return clamp(Math.round(raw / 50) * 50, MIN_GOAL_ML, MAX_GOAL_ML);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), max);
}

/** Bucket used in analytics so the exact weight never leaves the device. */
export function weightRange(weightKg?: number): string {
  if (!weightKg || weightKg <= 0) return "unknown";
  if (weightKg < 40) return "<40kg";
  if (weightKg >= 120) return "120kg+";
  const lo = Math.floor(weightKg / 10) * 10;
  return `${lo}-${lo + 10}kg`;
}

export function goalRange(goalMl: number): string {
  if (goalMl < 1500) return "<1.5L";
  if (goalMl < 2000) return "1.5-2L";
  if (goalMl < 2500) return "2-2.5L";
  if (goalMl < 3000) return "2.5-3L";
  if (goalMl < 3500) return "3-3.5L";
  return "3.5L+";
}

export function streakRange(streak: number): string {
  if (streak <= 0) return "0";
  if (streak <= 2) return "1-2";
  if (streak <= 6) return "3-6";
  if (streak <= 13) return "7-13";
  if (streak <= 29) return "14-29";
  return "30+";
}

/** "1.250 ml" / "2 L" / "42 oz", using the locale's separators. */
export function formatAmount(ml: number, unit: Unit, locale: string): string {
  if (unit === "oz") {
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(ml / ML_PER_OZ)} oz`;
  }
  if (Math.abs(ml) >= 1000) {
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(ml / 1000)} L`;
  }
  return `${new Intl.NumberFormat(locale).format(ml)} ml`;
}

/** Short form for buttons: "+250 ml", "+8 oz". */
export function formatCup(ml: number, unit: Unit, locale: string): string {
  if (unit === "oz") return `+${Math.round(ml / ML_PER_OZ)} oz`;
  return `+${new Intl.NumberFormat(locale).format(ml)} ml`;
}

/** "HH:mm" <-> minutes since midnight. */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function fromMinutes(total: number): string {
  const t = ((total % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDays(key: string, n: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return localDayKey(new Date(y, m - 1, d + n));
}

export type ChallengeDay = { date: string; status: "done" | "missed" | "today" | "future" };

/** 30-day challenge grid starting at `startDate`. A missed past day fails the run. */
export function challengeGrid(startDate: string, history: HistoryDay[], todayKey: string): {
  days: ChallengeDay[];
  completed: number;
  failed: boolean;
  finished: boolean;
} {
  const byDate = new Map(history.map((h) => [h.date, h]));
  const days: ChallengeDay[] = [];
  let completed = 0;
  let failed = false;
  for (let i = 0; i < CHALLENGE_DAYS; i++) {
    const date = addDays(startDate, i);
    const reached = byDate.get(date)?.reached === true;
    let status: ChallengeDay["status"];
    if (reached) status = "done";
    else if (date < todayKey) status = "missed";
    else if (date === todayKey) status = "today";
    else status = "future";
    if (status === "done") completed++;
    if (status === "missed") failed = true;
    days.push({ date, status });
  }
  return { days, completed, failed, finished: completed === CHALLENGE_DAYS };
}
