import { Modal, Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { analytics } from "../analytics";
import { formatClock, formatInterval } from "../i18n/format";
import { t } from "../i18n";
import { useHydration } from "../state/HydrationProvider";
import { Button, MAX_FONT_SCALE, radius, spacing, theme } from "../ui";

/** Own explanation screen shown after the first log, before the system prompt. */
export function NotificationPromptScreen({ visible }: { visible: boolean }) {
  const { snapshot, requestNotifications, dismissNotificationPrompt } = useHydration();
  const s = snapshot!.settings;
  const insets = useSafeAreaInsets();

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
      <View
        style={[
          styles.container,
          {
            // iOS shows this as a pageSheet, which already starts below the status bar.
            paddingTop: (Platform.OS === "ios" ? spacing.lg : insets.top + spacing.lg) + spacing.lg,
            paddingBottom: insets.bottom + spacing.xl,
          },
        ]}
      >
        <View style={styles.illustration} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <Text style={styles.bell}>🔔</Text>
          <Text style={styles.drop}>💧</Text>
        </View>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {t("notificationPrompt.title")}
        </Text>
        <Text style={styles.body}>
          {t("notificationPrompt.body", {
            interval: formatInterval(s.reminderIntervalMin),
            wake: formatClock(s.wakeTime),
            sleep: formatClock(s.sleepTime),
          })}
        </Text>
        <View style={styles.bullets}>
          <Bullet icon="✅" text={t("notificationPrompt.bullet1")} />
          <Bullet icon="🌙" text={t("notificationPrompt.bullet2")} />
        </View>
        <View style={styles.spacer} />
        <Button label={t("notificationPrompt.allow")} onPress={allow} theme={theme} />
        <Button label={t("notificationPrompt.later")} onPress={later} theme={theme} variant="ghost" style={styles.later} />
      </View>
    </Modal>
  );
}

function Bullet({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bullet} importantForAccessibility="no" accessibilityElementsHidden>
        {icon}
      </Text>
      <Text style={[styles.bullet, styles.bulletText]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, padding: spacing.lg },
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
  bulletRow: { flexDirection: "row", gap: spacing.sm },
  bullet: { fontSize: 15, color: theme.text, lineHeight: 21 },
  bulletText: { flex: 1 },
  spacer: { flex: 1 },
  later: { marginTop: spacing.sm },
});
