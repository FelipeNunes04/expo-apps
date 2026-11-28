/**
 * Remote-tunable parameters with local defaults (used offline, on first launch, or when Firebase
 * is not configured). Overrides come from Firebase Remote Config.
 */
import { withFirebase } from "../firebase";

export type RemoteConfig = {
  reminder_interval_minutes: number;
  review_prompt_goal_count: number;
  default_cup_ml: number;
  show_healthkit_suggestion: boolean;
};

export const REMOTE_CONFIG_DEFAULTS: RemoteConfig = {
  reminder_interval_minutes: 120,
  review_prompt_goal_count: 3,
  default_cup_ml: 250,
  show_healthkit_suggestion: true,
};

let current: RemoteConfig = { ...REMOTE_CONFIG_DEFAULTS };

export function getConfig(): RemoteConfig {
  return current;
}

export function setConfig(values: Partial<RemoteConfig>) {
  current = { ...current, ...values };
}

/** Fetches and activates remote values (cached by the SDK, default 12 h). Never throws. */
export async function refreshRemoteConfig(): Promise<void> {
  await withFirebase(async ({ remoteConfig: rc }) => {
    const instance = rc.getRemoteConfig();
    await rc.fetchAndActivate(instance);
    const next: Partial<RemoteConfig> = {};
    for (const key of Object.keys(REMOTE_CONFIG_DEFAULTS) as (keyof RemoteConfig)[]) {
      const value = rc.getValue(instance, key);
      if (value.getSource() !== "remote") continue;
      if (typeof REMOTE_CONFIG_DEFAULTS[key] === "boolean") {
        (next as Record<string, unknown>)[key] = value.asBoolean();
      } else {
        const n = value.asNumber();
        if (Number.isFinite(n) && n > 0) (next as Record<string, unknown>)[key] = n;
      }
    }
    setConfig(next);
  });
}
