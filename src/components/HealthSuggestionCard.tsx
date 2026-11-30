import { Platform, StyleSheet, Text, View } from "react-native";
import { HydrationCore } from "../../modules/hydration-core";
import { getConfig } from "../config/remoteConfig";
import { t } from "../i18n";
import { useHydration } from "../state/HydrationProvider";
import { Button, Card, spacing, theme } from "../ui";

/** One-time, dismissible suggestion to connect Apple Health. Never blocks the app. */
export function HealthSuggestionCard() {
  const { snapshot, connectHealth, updateOnboarding } = useHydration();
  if (!snapshot || (Platform.OS !== "ios" && Platform.OS !== "android")) return null;
  const { onboarding, settings } = snapshot;
  if (onboarding.healthKitSuggestionShown || settings.healthKitEnabled) return null;
  if (!getConfig().show_healthkit_suggestion || !HydrationCore.getHealthStatus().available) return null;
  // Only after the first log, so the first screen stays focused on drinking water.
  if (snapshot.progress.totalLogs < 1) return null;

  const android = Platform.OS === "android";
  const dismiss = () => updateOnboarding({ healthKitSuggestionShown: true });

  return (
    <Card theme={theme} style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.icon}>❤️</Text>
        <View style={styles.main}>
          <Text style={styles.title}>{t(android ? "health.androidSuggestionTitle" : "health.suggestionTitle")}</Text>
          <Text style={styles.body}>{t(android ? "health.androidSuggestionBody" : "health.suggestionBody")}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Button label={t("health.later")} onPress={dismiss} theme={theme} variant="ghost" style={styles.action} />
        <Button
          label={t("health.connect")}
          onPress={async () => {
            await connectHealth();
            dismiss();
          }}
          theme={theme}
          style={styles.action}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.lg },
  row: { flexDirection: "row", alignItems: "flex-start" },
  icon: { fontSize: 28, marginRight: spacing.md },
  main: { flex: 1 },
  title: { fontSize: 17, fontWeight: "700", color: theme.text },
  body: { color: theme.textSecondary, marginTop: 4, lineHeight: 20 },
  actions: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.md },
  action: { flex: 1, paddingVertical: 11 },
});
