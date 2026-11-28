import { locale, t } from ".";

/** 90 -> "1 h 30 min", 120 -> "2 horas", 45 -> "45 min". */
export function formatInterval(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return t("duration.minutes", { n: m });
  if (m === 0) return t("duration.hours", { count: h });
  return t("duration.hoursMinutes", { h, m });
}

/** Clock time in the user's locale ("07:00" or "7:00 AM"). */
export function formatClock(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

export function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString(locale, { weekday: "short", hour: "2-digit", minute: "2-digit" });
}
