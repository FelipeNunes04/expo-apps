import type { NotificationStatus, Snapshot } from "../../modules/hydration-core";
import { HydrationCore } from "../../modules/hydration-core";
import { goalRange, streakRange } from "../domain/hydration";
import { language } from "../i18n";
import { analytics } from ".";

/** User properties used for audiences/funnels. Ranges only, never exact personal values. */
export async function reportUserProperties(snap: Snapshot, status: NotificationStatus) {
  const granted = status === "granted" || status === "provisional" || status === "ephemeral";
  analytics.setUserProperty("daily_goal_range", goalRange(snap.settings.goalMl));
  analytics.setUserProperty("notifications_enabled", String(granted && snap.settings.notificationsEnabled));
  analytics.setUserProperty("healthkit_enabled", String(snap.settings.healthKitEnabled));
  analytics.setUserProperty("current_streak_range", streakRange(snap.streak));
  analytics.setUserProperty("app_language", language);
  analytics.setUserProperty("unit", snap.settings.unit);
  const widgets = await HydrationCore.getWidgetCount();
  analytics.setUserProperty("has_widget", String(widgets > 0));
}
