import { useCallback, useEffect, useState } from "react";
import * as Haptics from "expo-haptics";
import type { DayData } from "../types";
import { emptyDay, loadDay, saveDay } from "../utils/storage";

const DEFAULT_GOAL = 2000;

export function useWaterTracker() {
  const [data, setData] = useState<DayData>(emptyDay(DEFAULT_GOAL));

  useEffect(() => {
    loadDay(DEFAULT_GOAL).then(setData);
  }, []);

  const total = data.entries.reduce((sum, n) => sum + n, 0);
  const progress = Math.min(total / data.goal, 1);
  const remaining = Math.max(data.goal - total, 0);

  const addWater = useCallback(
    async (ml: number) => {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const updated = { ...data, entries: [...data.entries, ml] };
      setData(updated);
      await saveDay(updated);
    },
    [data],
  );

  const resetDay = useCallback(async () => {
    const updated = emptyDay(data.goal);
    setData(updated);
    await saveDay(updated);
  }, [data.goal]);

  const adjustGoal = useCallback(
    async (delta: number) => {
      const goal = Math.max(500, data.goal + delta);
      const updated = { ...data, goal };
      setData(updated);
      await saveDay(updated);
    },
    [data],
  );

  return { data, total, progress, remaining, addWater, resetDay, adjustGoal };
}
