import { legacyToImport } from "../legacy";

// 2026-11-28 22:30 in São Paulo (UTC-3) = 2026-11-29 01:30 UTC.
const lateEveningBR = new Date("2026-11-29T01:30:00Z");

describe("legacyToImport (1.0 AsyncStorage -> store v2)", () => {
  it("returns null when there is no 1.0 data", () => {
    expect(legacyToImport(null)).toBeNull();
  });

  it("returns null for corrupt JSON instead of throwing", () => {
    expect(legacyToImport("{not json")).toBeNull();
    expect(legacyToImport("null")).toBeNull();
  });

  it("keeps goal and today's entries when the saved date is today's UTC date", () => {
    const raw = JSON.stringify({ date: "2026-11-29", goal: 2750, entries: [250, 500, 250] });
    expect(legacyToImport(raw, lateEveningBR)).toEqual({ goalMl: 2750, legacyTodayMl: [250, 500, 250] });
  });

  it("also accepts the local date (1.0 used UTC, so both can be 'today')", () => {
    const raw = JSON.stringify({ date: "2026-11-28", goal: 2000, entries: [300] });
    expect(legacyToImport(raw, lateEveningBR)?.legacyTodayMl).toEqual([300]);
  });

  it("keeps the goal but drops entries from an old day", () => {
    const raw = JSON.stringify({ date: "2026-10-01", goal: 3000, entries: [500, 500] });
    expect(legacyToImport(raw, lateEveningBR)).toEqual({ goalMl: 3000, legacyTodayMl: [] });
  });

  it("ignores invalid values", () => {
    const raw = JSON.stringify({ date: "2026-11-29", goal: -5, entries: [250, "x", null, 0, 333.4] });
    expect(legacyToImport(raw, lateEveningBR)).toEqual({ goalMl: undefined, legacyTodayMl: [250, 333] });
  });
});
