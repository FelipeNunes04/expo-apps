/**
 * Single entry point for product analytics. Screens call `analytics.track`
 * and never import a vendor SDK, so the backend can be swapped here alone.
 * Phase 1: logs in development only. Phase 2 wires Firebase.
 */
export type EventParams = Record<string, string | number | boolean>;

let enabled = true;

export const analytics = {
  setEnabled(value: boolean) {
    enabled = value;
  },

  track(name: string, params: EventParams = {}) {
    if (!enabled) return;
    if (__DEV__) console.log(`[analytics] ${name}`, params);
  },

  setUserProperty(name: string, value: string) {
    if (!enabled) return;
    if (__DEV__) console.log(`[analytics] user property ${name}=${value}`);
  },
};
