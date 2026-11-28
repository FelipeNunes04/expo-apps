import { addDays, challengeGrid, formatAmount, fromMinutes, goalFromWeight, goalRange, streakRange, toMinutes, weightRange } from "../hydration";

describe("goalFromWeight", () => {
  it("uses 35 ml/kg rounded to 50 ml", () => {
    expect(goalFromWeight(70)).toBe(2450);
    expect(goalFromWeight(63)).toBe(2200); // 2205 -> 2200
    expect(goalFromWeight(81.5)).toBe(2850); // 2852.5 -> 2850
  });
  it("is clamped", () => {
    expect(goalFromWeight(5)).toBe(500);
    expect(goalFromWeight(400)).toBe(6000);
  });
});

describe("analytics ranges never expose exact values", () => {
  it("weight", () => {
    expect(weightRange(67.3)).toBe("60-70kg");
    expect(weightRange(70)).toBe("70-80kg");
    expect(weightRange(undefined)).toBe("unknown");
    expect(weightRange(130)).toBe("120kg+");
  });
  it("goal and streak", () => {
    expect(goalRange(2450)).toBe("2-2.5L");
    expect(streakRange(0)).toBe("0");
    expect(streakRange(7)).toBe("7-13");
    expect(streakRange(45)).toBe("30+");
  });
});

describe("formatting", () => {
  it("ml, liters and oz", () => {
    expect(formatAmount(750, "ml", "pt-BR")).toBe("750 ml");
    expect(formatAmount(2500, "ml", "pt-BR")).toBe("2,5 L");
    expect(formatAmount(2000, "ml", "en-US")).toBe("2 L");
    expect(formatAmount(2000, "oz", "en-US")).toBe("68 oz");
  });
  it("time helpers", () => {
    expect(toMinutes("07:30")).toBe(450);
    expect(fromMinutes(-15)).toBe("23:45");
    expect(fromMinutes(1455)).toBe("00:15");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("challengeGrid", () => {
  const h = (date: string, reached: boolean) => ({ date, totalMl: 0, goalMl: 2000, reached });
  it("tracks done, today and future days", () => {
    const g = challengeGrid("2026-11-26", [h("2026-11-26", true), h("2026-11-27", true)], "2026-11-28");
    expect(g.completed).toBe(2);
    expect(g.failed).toBe(false);
    expect(g.days[2].status).toBe("today");
    expect(g.days[3].status).toBe("future");
    expect(g.days).toHaveLength(30);
  });
  it("a missed past day fails the run", () => {
    const g = challengeGrid("2026-11-25", [h("2026-11-25", true), h("2026-11-26", false)], "2026-11-28");
    expect(g.failed).toBe(true);
    expect(g.days[1].status).toBe("missed");
  });
});

describe("units", () => {
  it("defaults to oz only in the US", () => {
    const { defaultUnit } = jest.requireActual("../hydration") as typeof import("../hydration");
    expect(defaultUnit("US")).toBe("oz");
    expect(defaultUnit("BR")).toBe("ml");
    expect(defaultUnit(null)).toBe("ml");
  });
  it("quick amounts follow the unit and include the user's cup", () => {
    const { quickAmounts } = jest.requireActual("../hydration") as typeof import("../hydration");
    expect(quickAmounts(250, "ml")).toEqual([250, 500, 750]);
    expect(quickAmounts(237, "oz")).toEqual([237, 473, 710]);
    expect(quickAmounts(500, "ml")).toEqual([500, 750]);
  });
});
