import { useCallback, useEffect, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Settings } from "../../modules/hydration-core";
import { HydrationCore } from "../../modules/hydration-core";
import { analytics } from "../analytics";
import { Chips, Stepper } from "../components/Controls";
import {
  clamp,
  CUP_OPTIONS_ML,
  CUP_OPTIONS_OZ,
  DEFAULT_CUP_OZ_ML,
  formatAmount,
  formatCup,
  fromMinutes,
  goalFromWeight,
  goalRange,
  MAX_GOAL_ML,
  MIN_GOAL_ML,
  toMinutes,
} from "../domain/hydration";
import { locale, region, t } from "../i18n";
import { formatDateTime, formatInterval } from "../i18n/format";
import { useHydration } from "../state/HydrationProvider";
import { supportChannel } from "../support/tips";
import { Card, radius, spacing, theme, typography } from "../ui";

const INTERVAL_OPTIONS = [60, 90, 120, 150, 180, 240];

type Props = { onClose: () => void; onOpenSupport: () => void };

/** Apple Health on iOS, Health Connect on Android: same feature, platform names. */
const hk = (key: string) =>
  Platform.OS === "android" ? `health.android${key.charAt(0).toUpperCase()}${key.slice(1)}` : `health.${key}`;

export function SettingsScreen({ onClose, onOpenSupport }: Props) {
  const { snapshot, updateSettings, notificationStatus, requestNotifications, connectHealth } = useHydration();
  const [health, setHealth] = useState(() => HydrationCore.getHealthStatus());
  const settings = snapshot!.settings;
  const unit = settings.unit;
  const [nextReminder, setNextReminder] = useState<number | null | undefined>(undefined);

  const loadNext = useCallback(() => {
    HydrationCore.getPendingReminders().then((dates) => setNextReminder(dates.find((d) => d > Date.now()) ?? null));
  }, []);
  useEffect(loadNext, [loadNext, snapshot]);

  // The goal (derived from weight) is sent as a range and wake/sleep times not at all, to keep
  // personal data out of analytics (see src/analytics/index.ts).
  function analyticsValue<K extends keyof Settings>(key: K, value: Settings[K]): { value?: string | number | boolean } {
    if (key === "goalMl") return { value: goalRange(value as number) };
    if (key === "wakeTime" || key === "sleepTime") return {};
    return { value: typeof value === "number" || typeof value === "boolean" ? value : String(value) };
  }

  function change<K extends keyof Settings>(key: K, value: Settings[K]) {
    updateSettings({ [key]: value } as Partial<Settings>);
    analytics.track("settings_changed", { setting: key, ...analyticsValue(key, value) });
  }

  // Switching unit also moves the default cup to the closest size of the new unit's list.
  const changeUnit = (next: "ml" | "oz") => {
    if (next === unit) return;
    const options = next === "oz" ? CUP_OPTIONS_OZ : CUP_OPTIONS_ML;
    const closest = options.reduce((a, b) => (Math.abs(b - settings.cupMl) < Math.abs(a - settings.cupMl) ? b : a));
    updateSettings({ unit: next, cupMl: options.includes(settings.cupMl) ? settings.cupMl : closest || DEFAULT_CUP_OZ_ML });
    analytics.track("settings_changed", { setting: "unit", value: next });
  };

  const granted = notificationStatus === "granted" || notificationStatus === "provisional" || notificationStatus === "ephemeral";

  const toggleMarketing = async (on: boolean) => {
    if (on && !granted) {
      const ok = await requestNotifications();
      if (!ok) return;
    }
    change("marketingOptIn", on);
  };

  const toggleAnalytics = (on: boolean) => {
    // Record the opt-out itself before collection stops; nothing is sent afterwards.
    if (!on) change("analyticsEnabled", on);
    else {
      updateSettings({ analyticsEnabled: true });
      analytics.setEnabled(true);
      analytics.track("settings_changed", { setting: "analyticsEnabled", value: true });
    }
  };

  const toggleHealth = async (on: boolean) => {
    if (on) await connectHealth();
    else change("healthKitEnabled", false);
    setHealth(HydrationCore.getHealthStatus());
  };
  // Write permission was asked before but is now denied (user changed it in the Health app).
  const healthDenied = settings.healthKitEnabled && !health.authorized;

  const toggleReminders = async (on: boolean) => {
    if (on && notificationStatus === "undetermined") await requestNotifications();
    change("notificationsEnabled", on);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {t("settings.title")}
        </Text>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" style={styles.close}>
          <Text style={styles.closeText}>{t("common.done")}</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.section}>{t("settings.goal")}</Text>
        <Card theme={theme}>
          <Stepper
            large
            accessibilityName={t("settings.goal")}
            value={formatAmount(settings.goalMl, unit, locale)}
            atMin={settings.goalMl <= MIN_GOAL_ML}
            atMax={settings.goalMl >= MAX_GOAL_ML}
            onDecrement={() => change("goalMl", clamp(settings.goalMl - 100, MIN_GOAL_ML, MAX_GOAL_ML))}
            onIncrement={() => change("goalMl", clamp(settings.goalMl + 100, MIN_GOAL_ML, MAX_GOAL_ML))}
          />
          {settings.weightKg ? (
            <Pressable
              onPress={() => change("goalMl", goalFromWeight(settings.weightKg!))}
              style={styles.link}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>
                {t("settings.recalculate")} ({formatAmount(goalFromWeight(settings.weightKg), unit, locale)})
              </Text>
            </Pressable>
          ) : null}
        </Card>

        <Text style={styles.section}>{t("settings.cup")}</Text>
        <Card theme={theme}>
          <Chips
            options={unit === "oz" ? CUP_OPTIONS_OZ : CUP_OPTIONS_ML}
            value={settings.cupMl}
            onChange={(v) => change("cupMl", v)}
            format={(v) => formatCup(v, unit, locale).slice(1)}
          />
          <Text style={styles.hint}>{t(Platform.OS === "android" ? "settings.cupHintAndroid" : "settings.cupHint")}</Text>
        </Card>

        <Text style={styles.section}>{t("settings.unit")}</Text>
        <Card theme={theme}>
          <Chips<"ml" | "oz">
            options={["ml", "oz"]}
            value={unit}
            onChange={changeUnit}
            format={(v) => (v === "ml" ? t("settings.unitMl") : t("settings.unitOz"))}
          />
        </Card>

        <Text style={styles.section}>{t("settings.schedule")}</Text>
        <Card theme={theme}>
          <Stepper
            icon="☀️"
            label={t("settings.wake")}
            value={settings.wakeTime}
            onDecrement={() => change("wakeTime", fromMinutes(toMinutes(settings.wakeTime) - 15))}
            onIncrement={() => change("wakeTime", fromMinutes(toMinutes(settings.wakeTime) + 15))}
          />
          <View style={styles.divider} />
          <Stepper
            icon="🌙"
            label={t("settings.sleep")}
            value={settings.sleepTime}
            onDecrement={() => change("sleepTime", fromMinutes(toMinutes(settings.sleepTime) - 15))}
            onIncrement={() => change("sleepTime", fromMinutes(toMinutes(settings.sleepTime) + 15))}
          />
        </Card>

        <Text style={styles.section}>{t("settings.reminders")}</Text>
        <Card theme={theme}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>{t("settings.remindersEnabled")}</Text>
            <Switch
              value={settings.notificationsEnabled && notificationStatus !== "denied"}
              onValueChange={toggleReminders}
              accessibilityLabel={t("settings.remindersEnabled")}
              disabled={notificationStatus === "denied"}
              trackColor={{ true: theme.primary, false: undefined }}
            />
          </View>
          {notificationStatus === "denied" ? (
            <Pressable onPress={() => Linking.openSettings()} style={styles.denied} accessibilityRole="button">
              <Text style={styles.deniedText}>{t("settings.notificationsDenied")}</Text>
              <Text
                style={styles.linkText}
                accessibilityLabel={t(Platform.OS === "android" ? "settings.enableInSettingsAndroid" : "settings.enableInSettings")}
              >
                {t(Platform.OS === "android" ? "settings.enableInSettingsAndroid" : "settings.enableInSettings")} ›
              </Text>
            </Pressable>
          ) : settings.notificationsEnabled ? (
            <>
              <Text style={[styles.label, styles.spaced]}>{t("settings.interval")}</Text>
              <Chips
                options={__DEV__ ? [1, ...INTERVAL_OPTIONS] : INTERVAL_OPTIONS}
                value={settings.reminderIntervalMin}
                onChange={(v) => change("reminderIntervalMin", v)}
                format={formatInterval}
              />
              {nextReminder !== undefined && (
                <Text style={styles.hint}>
                  {nextReminder ? t("settings.nextReminder", { time: formatDateTime(nextReminder) }) : t("settings.noReminder")}
                </Text>
              )}
            </>
          ) : null}
        </Card>

        {(Platform.OS === "ios" || Platform.OS === "android") && (
          <>
            <Text style={styles.section}>{t(hk("title"))}</Text>
            <Card theme={theme}>
              <View style={styles.switchRow}>
                <Text style={styles.label} importantForAccessibility="no" accessibilityElementsHidden>
                  ❤️{"  "}
                </Text>
                <Text style={[styles.label, styles.flex]}>{t(hk("toggle"))}</Text>
                <Switch
                  value={settings.healthKitEnabled && health.authorized}
                  onValueChange={toggleHealth}
                  accessibilityLabel={t(hk("toggle"))}
                  disabled={!health.available}
                  trackColor={{ true: theme.primary, false: undefined }}
                />
              </View>
              <Text style={styles.hint}>
                {!health.available ? t(hk("unavailable")) : healthDenied ? t(hk("denied")) : t(hk("hint"))}
              </Text>
            </Card>
          </>
        )}

        <Text style={styles.section}>{t("settings.marketing")}</Text>
        <Card theme={theme}>
          <View style={styles.switchRow}>
            <Text style={[styles.label, styles.flex]}>{t("settings.marketing")}</Text>
            <Switch
              value={settings.marketingOptIn && granted}
              onValueChange={toggleMarketing}
              accessibilityLabel={t("settings.marketing")}
              disabled={notificationStatus === "denied"}
              trackColor={{ true: theme.primary, false: undefined }}
            />
          </View>
          <Text style={styles.hint}>
            {notificationStatus === "denied" ? t("settings.marketingNeedsPermission") : t("settings.marketingHint")}
          </Text>
        </Card>

        <Text style={styles.section}>{t("settings.privacy")}</Text>
        <Card theme={theme}>
          <View style={styles.switchRow}>
            <Text style={[styles.label, styles.flex]}>{t("settings.analytics")}</Text>
            <Switch
              value={settings.analyticsEnabled}
              onValueChange={toggleAnalytics}
              accessibilityLabel={t("settings.analytics")}
              trackColor={{ true: theme.primary, false: undefined }}
            />
          </View>
          <Text style={styles.hint}>{t("settings.analyticsHint")}</Text>
        </Card>

        <Text style={styles.section}>{t("settings.about")}</Text>
        {supportChannel(Platform.OS, region) && (
          <Pressable
            onPress={onOpenSupport}
            accessibilityRole="button"
            style={({ pressed }) => [styles.supportRow, pressed && { opacity: 0.7 }]}
          >
            <Text style={[styles.label, styles.flex]}>{t("support.settingsRow")}</Text>
            <Text style={styles.chevron} importantForAccessibility="no" accessibilityElementsHidden>
              ›
            </Text>
          </Pressable>
        )}
        <Text style={styles.version}>{t("settings.version", { version: snapshot!.appVersion })}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: spacing.lg, paddingBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: "800", color: theme.text },
  close: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "flex-end", paddingHorizontal: spacing.sm },
  closeText: { color: theme.action, fontWeight: "700", fontSize: 17 },
  content: { padding: spacing.lg, paddingTop: 0, paddingBottom: spacing.xl * 2 },
  section: { ...typography.section, color: theme.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm },
  hint: { color: theme.textSecondary, marginTop: spacing.md, fontSize: 13 },
  label: { color: theme.text, fontSize: 16, fontWeight: "600" },
  spaced: { marginTop: spacing.md, marginBottom: spacing.sm },
  divider: { height: 1, backgroundColor: theme.border, marginVertical: spacing.md },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
  flex: { flex: 1 },
  link: { minHeight: 44, alignItems: "center", justifyContent: "center", marginTop: spacing.xs },
  linkText: { color: theme.action, fontWeight: "700", textAlign: "center" },
  denied: { marginTop: spacing.md, padding: spacing.md, backgroundColor: "#FEF3C7", borderRadius: radius.md },
  deniedText: { color: "#92400E", marginBottom: spacing.xs },
  version: { color: theme.mutedText, fontSize: 13 },
  supportRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: theme.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: theme.border,
  },
  chevron: { color: theme.muted, fontSize: 24, fontWeight: "600" },
});
