import { requireOptionalNativeModule, type EventSubscription } from "expo-modules-core";

export type Unit = "ml" | "oz";
export type LogSource = "app" | "widget" | "siri" | "notification_action" | "tile" | "legacy";
export type NotificationStatus = "undetermined" | "denied" | "granted" | "provisional" | "ephemeral";

export type Settings = {
  goalMl: number;
  weightKg?: number;
  wakeTime: string;
  sleepTime: string;
  reminderIntervalMin: number;
  cupMl: number;
  unit: Unit;
  notificationsEnabled: boolean;
  marketingOptIn: boolean;
  analyticsEnabled: boolean;
  healthKitEnabled: boolean;
};

export type Onboarding = {
  completed: boolean;
  mode: "full" | "schedule-only";
  notificationPromptShown: boolean;
  healthKitSuggestionShown: boolean;
};

export type Progress = {
  goalReachedCount: number;
  unlockedAchievements: number[];
  lastReviewPromptVersion?: string;
  challengeStartDate?: string;
  lastKnownStreak: number;
  totalLogs: number;
};

export type Entry = { id: string; ts: number; ml: number; source: LogSource; hk?: string };

export type HistoryDay = { date: string; totalMl: number; goalMl: number; reached: boolean };

export type Snapshot = {
  settings: Settings;
  onboarding: Onboarding;
  progress: Progress;
  today: { date: string; totalMl: number; goalMl: number; reached: boolean; entries: Entry[] };
  streak: number;
  history: HistoryDay[];
  appVersion: string;
};

export type LogResult = {
  entry: Entry;
  reachedGoalNow: boolean;
  streak: number;
  unlockedAchievement: number | null;
  goalReachedCount: number;
  snapshot: Snapshot;
};

export type PendingEvent = { name: string; params: Record<string, string | number | boolean>; ts: number };

export type NativeTexts = {
  reminderTitles: string[];
  reminderBodies: string[];
  actionDrink: string;
  widgetOf: string;
  widgetGoalReached: string;
  widgetAddCup: string;
  widgetStreakDays: string;
  siriLogged: string;
  siriToday: string;
  siriNotReady: string;
  siriOutOfRange: string;
  locale: string;
};

/** A tip product as the App Store returns it; `price` is already localized ("R$ 4,90"). */
export type TipProduct = { id: string; name: string; price: string };
export type TipProducts = { products: TipProduct[]; error?: string };
export type TipResult = { status: "success" | "cancelled" | "pending" | "error"; code?: string };

export type HealthStatus = { available: boolean; enabled: boolean; authorized: boolean };

export type InitPayload = {
  goalMl?: number;
  cupMl?: number;
  reminderIntervalMin?: number;
  unit?: Unit;
  /** Today's amounts from the 1.0 AsyncStorage format. Marks the user as existing. */
  legacyTodayMl?: number[];
};

type NativeModule = {
  getSnapshot(): string | null;
  initialize(payload: InitPayload): string;
  logWater(ml: number, source: LogSource): string | null;
  deleteEntry(id: string): string | null;
  updateSettings(patch: Partial<Settings>): string | null;
  updateOnboarding(patch: Partial<Onboarding>): string | null;
  updateProgress(patch: Partial<Progress>): string | null;
  setNativeTexts(texts: Partial<NativeTexts>): void;
  refresh(): string | null;
  drainEvents(): string;
  getNotificationStatus(): Promise<NotificationStatus>;
  requestNotificationPermission(): Promise<boolean>;
  getPendingReminders(): Promise<number[]>;
  getWidgetCount(): Promise<number>;
  getHealthStatus(): HealthStatus;
  connectHealth(): Promise<boolean>;
  reloadWidgets(): void;
  canMakePayments?(): boolean;
  getTipProducts?(ids: string[]): Promise<TipProducts>;
  purchaseTip?(id: string): Promise<TipResult>;
  addListener(event: "onStateChanged", listener: () => void): EventSubscription;
  addListener(event: "onTipCompleted", listener: (e: { productId: string }) => void): EventSubscription;
};

const native = requireOptionalNativeModule<NativeModule>("HydrationCore");

/** False on platforms where the native core is not built yet (web, Android before phase 7). */
export const isAvailable = native != null;

function mod(): NativeModule {
  if (!native) throw new Error("HydrationCore native module is not available on this platform");
  return native;
}

const parse = <T>(json: string | null): T | null => (json == null ? null : (JSON.parse(json) as T));

export const HydrationCore = {
  getSnapshot: () => parse<Snapshot>(mod().getSnapshot()),
  initialize: (payload: InitPayload) => parse<Snapshot>(mod().initialize(payload))!,
  logWater: (ml: number, source: LogSource = "app") => parse<LogResult>(mod().logWater(ml, source)),
  deleteEntry: (id: string) => parse<Snapshot>(mod().deleteEntry(id)),
  updateSettings: (patch: Partial<Settings>) => parse<Snapshot>(mod().updateSettings(patch)),
  updateOnboarding: (patch: Partial<Onboarding>) => parse<Snapshot>(mod().updateOnboarding(patch)),
  updateProgress: (patch: Partial<Progress>) => parse<Snapshot>(mod().updateProgress(patch)),
  setNativeTexts: (texts: Partial<NativeTexts>) => mod().setNativeTexts(texts),
  refresh: () => parse<Snapshot>(mod().refresh()),
  drainEvents: () => parse<PendingEvent[]>(mod().drainEvents()) ?? [],
  getNotificationStatus: () => mod().getNotificationStatus(),
  requestNotificationPermission: () => mod().requestNotificationPermission(),
  getPendingReminders: () => mod().getPendingReminders(),
  getWidgetCount: () => (native ? native.getWidgetCount() : Promise.resolve(0)),
  reloadWidgets: () => native?.reloadWidgets(),
  getHealthStatus: (): HealthStatus => native?.getHealthStatus() ?? { available: false, enabled: false, authorized: false },
  connectHealth: () => mod().connectHealth(),
  addStateListener: (listener: () => void): EventSubscription | null =>
    native ? native.addListener("onStateChanged", listener) : null,
  // Tips: implemented on iOS only; elsewhere they report "not available" instead of throwing.
  canMakePayments: () => native?.canMakePayments?.() ?? false,
  getTipProducts: (ids: string[]): Promise<TipProducts> =>
    native?.getTipProducts ? native.getTipProducts(ids) : Promise.resolve({ products: [], error: "not_supported" }),
  purchaseTip: (id: string): Promise<TipResult> =>
    native?.purchaseTip ? native.purchaseTip(id) : Promise.resolve({ status: "error", code: "not_supported" }),
  addTipListener: (listener: (productId: string) => void): EventSubscription | null =>
    native ? native.addListener("onTipCompleted", (e) => listener(e.productId)) : null,
};
