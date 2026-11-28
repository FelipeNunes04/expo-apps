/**
 * Remote-tunable parameters with local defaults. Phase 1 serves the defaults;
 * Phase 2 fetches overrides from Firebase Remote Config.
 */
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
