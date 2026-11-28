import { Modal, StyleSheet, Text, View } from "react-native";
import { analytics } from "../analytics";
import { formatClock, formatInterval } from "../i18n/format";
import { t } from "../i18n";
import { useHydration } from "../state/HydrationProvider";
import { Button, radius, spacing, theme } from "../ui";

/** Own explanation screen shown after the first log, before the system prompt. */
export function NotificationPromptScreen({ visible }: { visible: boolean }) {
  const { snapshot, requestNotifications, dismissNotificationPrompt } = useHydration();
  const s = snapshot!.settings;

  const allow = async () => {
    dismissNotificationPrompt();
    await requestNotifications();
  };

  const later = () => {
    analytics.track("notification_preprompt_declined");
    dismissNotificationPrompt();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={later}>
      <View style={styles.container}>
        <View style={styles.illustration}>
          <Text style={styles.bell}>🔔</Text>
          <Text style={styles.drop}>💧</Text>
        </View>
        <Text style={styles.title}>{t("notificationPrompt.title")}</Text>
        <Text style={styles.body}>
          {t("notificationPrompt.body", {
            interval: formatInterval(s.reminderIntervalMin),
            wake: formatClock(s.wakeTime),
            sleep: formatClock(s.sleepTime),
          })}
        </Text>
        <View style={styles.bullets}>
          <Text style={styles.bullet}>✅  {t("notificationPrompt.bullet1")}</Text>
          <Text style={styles.bullet}>🌙  {t("notificationPrompt.bullet2")}</Text>
        </View>
        <View style={styles.spacer} />
        <Button label={t("notificationPrompt.allow")} onPress={allow} theme={theme} />
        <Button label={t("notificationPrompt.later")} onPress={later} theme={theme} variant="ghost" style={styles.later} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, padding: spacing.lg, paddingTop: spacing.xl * 1.5, paddingBottom: spacing.xl },
  illustration: {
    alignSelf: "center",
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: theme.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xl,
  },
  bell: { fontSize: 60 },
  drop: { position: "absolute", right: 14, bottom: 14, fontSize: 34 },
  title: { fontSize: 26, fontWeight: "800", color: theme.text, textAlign: "center", marginBottom: spacing.md },
  body: { fontSize: 16, lineHeight: 23, color: theme.textSecondary, textAlign: "center" },
  bullets: { marginTop: spacing.xl, backgroundColor: theme.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  bullet: { fontSize: 15, color: theme.text, lineHeight: 21 },
  spacer: { flex: 1 },
  later: { marginTop: spacing.sm },
});
