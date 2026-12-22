/**
 * Single entry point for product analytics. Screens call `analytics.track` and never import a
 * vendor SDK, so the backend can be swapped here alone (today: Firebase Analytics).
 *
 * Privacy rules enforced here and in callers:
 * - no advertising identifiers (FirebaseAnalyticsCore, see plugins/withFirebasePrivacy.js);
 * - no personal data; weight and goal are sent only as ranges (src/domain/hydration.ts);
 * - the user can turn collection off in Settings ("Enviar dados de uso").
 */
import { withFirebase } from "../firebase";

export type EventParams = Record<string, string | number | boolean>;

/** Screen names shown in GA4 reports. Keep them stable: renaming one splits its history. */
export type ScreenName =
  | "onboarding_weight"
  | "onboarding_schedule"
  | "onboarding_goal"
  | "home"
  | "settings"
  | "challenge"
  | "support"
  | "goal_celebration"
  | "notification_prompt";

let enabled = true;

/** Firebase params must be strings or numbers; booleans are sent as "true"/"false". */
function normalize(params: EventParams): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(params)) out[k] = typeof v === "boolean" ? String(v) : v;
  return out;
}

export const analytics = {
  setEnabled(value: boolean) {
    enabled = value;
    withFirebase(({ analytics: a }) => a.setAnalyticsCollectionEnabled(a.getAnalytics(), value));
  },

  track(name: string, params: EventParams = {}) {
    if (__DEV__) console.log(`[analytics] ${name}`, params);
    if (!enabled) return;
    withFirebase(({ analytics: a }) =>
      // logEvent is overloaded per standard event; custom events go through the generic signature.
      (a.logEvent as (x: unknown, n: string, p?: object) => Promise<void>)(a.getAnalytics(), name, normalize(params)),
    );
  },

  /**
   * Native automatic screen reporting is off (firebase.json): it only sees React Native's host
   * view controllers. screen_class is sent too, otherwise Firebase fills it with that class.
   */
  screen(name: ScreenName) {
    if (__DEV__) console.log(`[analytics] screen_view ${name}`);
    if (!enabled) return;
    withFirebase(({ analytics: a }) => a.logScreenView(a.getAnalytics(), { screen_name: name, screen_class: name }));
  },

  setUserProperty(name: string, value: string) {
    if (__DEV__) console.log(`[analytics] user property ${name}=${value}`);
    if (!enabled) return;
    withFirebase(({ analytics: a }) => a.setUserProperty(a.getAnalytics(), name, value));
  },
};
