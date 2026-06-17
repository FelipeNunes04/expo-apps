import { getItem, setItem } from "../../../shared/src";
import type { DayData } from "../types";

const STORAGE_KEY = "@water_tracker";

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function emptyDay(goal: number): DayData {
  return { date: todayKey(), goal, entries: [] };
}

export async function loadDay(defaultGoal: number): Promise<DayData> {
  const saved = await getItem<DayData>(STORAGE_KEY, emptyDay(defaultGoal));
  if (saved.date === todayKey()) return saved;
  const fresh = emptyDay(saved.goal);
  await setItem(STORAGE_KEY, fresh);
  return fresh;
}

export async function saveDay(data: DayData): Promise<void> {
  await setItem(STORAGE_KEY, data);
}
