import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import * as Haptics from "expo-haptics";
import * as StoreReview from "expo-store-review";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  HydrationCore,
  isAvailable,
  type LogResult,
  type LogSource,
  type NotificationStatus,
  type Onboarding,
  type Progress,
  type Settings,
  type Snapshot,
} from "../../modules/hydration-core";
import { analytics } from "../analytics";
import { reportUserProperties } from "../analytics/userProperties";
import { crash } from "../crash";
import { getConfig, refreshRemoteConfig } from "../config/remoteConfig";
import { listenPushOpens, syncPushTopics } from "../push";
import { LEGACY_KEY, legacyToImport } from "../domain/legacy";
import { language, region, tList, t } from "../i18n";
import { DEFAULT_CUP_OZ_ML, defaultUnit } from "../domain/hydration";

type HydrationContext = {
  snapshot: Snapshot | null;
  /** False on platforms without the native core yet. */
  supported: boolean;
  notificationStatus: NotificationStatus;
  celebration: LogResult | null;
  showNotificationPrompt: boolean;
  log: (ml: number, source?: LogSource) => LogResult | null;
  deleteEntry: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  updateOnboarding: (patch: Partial<Onboarding>) => void;
  updateProgress: (patch: Partial<Progress>) => void;
  requestNotifications: () => Promise<boolean>;
  /** Optional Apple Health connection (write-only). Never required to use the app. */
  connectHealth: () => Promise<boolean>;
  refreshNotificationStatus: () => Promise<NotificationStatus>;
  dismissCelebration: () => void;
  dismissNotificationPrompt: () => void;
};

const Ctx = createContext<HydrationContext | null>(null);

function nativeTexts() {
  return {
    reminderTitles: tList("native.reminderTitles"),
    reminderBodies: tList("native.reminderBodies"),
    actionDrink: t("native.actionDrink"),
    widgetOf: t("native.widgetOf"),
    widgetGoalReached: t("native.widgetGoalReached"),
    widgetAddCup: t("native.widgetAddCup"),
    widgetStreakDays: t("native.widgetStreakDays"),
    siriLogged: t("native.siriLogged"),
    siriToday: t("native.siriToday"),
    siriNotReady: t("native.siriNotReady"),
    siriOutOfRange: t("native.siriOutOfRange"),
    locale: language,
  };
}

/** Forwards events queued by native code (widget, notification action, core rules). */
function flushNativeEvents() {
  for (const e of HydrationCore.drainEvents()) analytics.track(e.name, e.params);
}

async function boot(): Promise<Snapshot> {
  let snap = HydrationCore.getSnapshot();
  if (!snap) {
    // First launch: give Remote Config a short chance so defaults (cup, interval) can be tuned
    // remotely for new users; offline or slow networks fall back to local defaults.
    await Promise.race([refreshRemoteConfig(), new Promise((r) => setTimeout(r, 1500))]);
    // Import 1.0 data if present. The old key is left in place on purpose (rollback safety).
    const legacy = legacyToImport(await AsyncStorage.getItem(LEGACY_KEY));
    const cfg = getConfig();
    const unit = defaultUnit(region);
    snap = HydrationCore.initialize({
      unit,
      cupMl: unit === "oz" ? DEFAULT_CUP_OZ_ML : cfg.default_cup_ml,
      reminderIntervalMin: cfg.reminder_interval_minutes,
      ...(legacy ?? {}),
    });
  }
  analytics.setEnabled(snap.settings.analyticsEnabled);
  crash.setEnabled(snap.settings.analyticsEnabled);
  HydrationCore.setNativeTexts(nativeTexts());
  return HydrationCore.refresh() ?? snap;
}

const isGranted = (s: NotificationStatus) => s === "granted" || s === "provisional" || s === "ephemeral";

export function HydrationProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<NotificationStatus>("undetermined");
  const [celebration, setCelebration] = useState<LogResult | null>(null);
  const [showNotificationPrompt, setShowNotificationPrompt] = useState(false);
  const pendingReview = useRef(false);

  const refreshNotificationStatus = useCallback(async () => {
    const s = await HydrationCore.getNotificationStatus();
    setNotificationStatus(s);
    return s;
  }, []);

  useEffect(() => {
    if (!isAvailable) return;
    let mounted = true;
    boot().then(async (s) => {
      if (!mounted) return;
      setSnapshot(s);
      flushNativeEvents();
      refreshRemoteConfig();
      const status = await HydrationCore.getNotificationStatus();
      if (!mounted) return;
      setNotificationStatus(status);
      reportUserProperties(s, status);
    });
    const stopPushOpens = listenPushOpens();

    const appStateSub = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      const s = HydrationCore.refresh();
      if (s) setSnapshot(s);
      flushNativeEvents();
      refreshNotificationStatus().then((status) => s && reportUserProperties(s, status));
    });
    // Native changes while the app is alive (e.g. "Bebi um copo" from a notification).
    const nativeSub = HydrationCore.addStateListener(() => {
      const s = HydrationCore.getSnapshot();
      if (s) setSnapshot(s);
    });
    return () => {
      mounted = false;
      stopPushOpens();
      appStateSub.remove();
      nativeSub?.remove();
    };
  }, [refreshNotificationStatus]);

  // Usage-data opt-out (analytics and crash reports) and push topics follow the settings and the permission.
  const analyticsEnabled = snapshot?.settings.analyticsEnabled;
  const marketingOptIn = snapshot?.settings.marketingOptIn ?? false;
  useEffect(() => {
    if (analyticsEnabled === undefined) return;
    analytics.setEnabled(analyticsEnabled);
    crash.setEnabled(analyticsEnabled);
  }, [analyticsEnabled]);
  useEffect(() => {
    if (!snapshot) return;
    syncPushTopics({ language, marketingOptIn, permissionGranted: isGranted(notificationStatus) });
  }, [snapshot, marketingOptIn, notificationStatus]);

  const maybeAskReview = useCallback(async () => {
    const snap = HydrationCore.getSnapshot();
    if (!snap) return;
    if (snap.progress.lastReviewPromptVersion === snap.appVersion) return;
    if (!(await StoreReview.isAvailableAsync())) return;
    await StoreReview.requestReview();
    analytics.track("review_prompt_shown");
    const s = HydrationCore.updateProgress({ lastReviewPromptVersion: snap.appVersion });
    if (s) setSnapshot(s);
  }, []);

  const log = useCallback(
    (ml: number, source: LogSource = "app") => {
      const result = HydrationCore.logWater(ml, source);
      if (!result) return null;
      setSnapshot(result.snapshot);
      flushNativeEvents();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const s = result.snapshot;
      if (result.reachedGoalNow) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setCelebration(result);
        if (
          result.goalReachedCount >= getConfig().review_prompt_goal_count &&
          s.progress.lastReviewPromptVersion !== s.appVersion
        ) {
          pendingReview.current = true;
        }
      }
      if (!s.onboarding.notificationPromptShown) {
        HydrationCore.getNotificationStatus().then((status) => {
          setNotificationStatus(status);
          if (status === "undetermined") {
            setShowNotificationPrompt(true);
            analytics.track("notification_preprompt_shown");
            const next = HydrationCore.updateOnboarding({ notificationPromptShown: true });
            if (next) setSnapshot(next);
          }
        });
      }
      return result;
    },
    [],
  );

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
    if (pendingReview.current) {
      pendingReview.current = false;
      // Let the celebration close first so the system sheet isn't stacked on it.
      setTimeout(maybeAskReview, 600);
    }
  }, [maybeAskReview]);

  const requestNotifications = useCallback(async () => {
    const granted = await HydrationCore.requestNotificationPermission();
    analytics.track("notification_permission_result", { granted });
    await refreshNotificationStatus();
    return granted;
  }, [refreshNotificationStatus]);

  const value = useMemo<HydrationContext>(
    () => ({
      snapshot,
      supported: isAvailable,
      notificationStatus,
      celebration,
      showNotificationPrompt,
      log,
      deleteEntry: (id) => {
        const s = HydrationCore.deleteEntry(id);
        if (s) setSnapshot(s);
      },
      updateSettings: (patch) => {
        const s = HydrationCore.updateSettings(patch);
        if (s) setSnapshot(s);
      },
      updateOnboarding: (patch) => {
        const s = HydrationCore.updateOnboarding(patch);
        if (s) setSnapshot(s);
      },
      updateProgress: (patch) => {
        const s = HydrationCore.updateProgress(patch);
        if (s) setSnapshot(s);
      },
      requestNotifications,
      connectHealth: async () => {
        const granted = await HydrationCore.connectHealth();
        analytics.track("healthkit_permission_result", { granted });
        analytics.setUserProperty("healthkit_enabled", String(granted));
        const s = HydrationCore.getSnapshot();
        if (s) setSnapshot(s);
        return granted;
      },
      refreshNotificationStatus,
      dismissCelebration,
      dismissNotificationPrompt: () => setShowNotificationPrompt(false),
    }),
    [snapshot, notificationStatus, celebration, showNotificationPrompt, log, requestNotifications, refreshNotificationStatus, dismissCelebration],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHydration(): HydrationContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useHydration must be used inside HydrationProvider");
  return ctx;
}
