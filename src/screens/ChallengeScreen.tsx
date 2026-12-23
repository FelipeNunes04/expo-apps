import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { analytics } from "../analytics";
import { ACHIEVEMENTS, challengeGrid } from "../domain/hydration";
import { t } from "../i18n";
import { useHydration } from "../state/HydrationProvider";
import { Button, Card, MAX_FONT_SCALE, radius, spacing, theme, typography } from "../ui";

type Props = { onClose: () => void };

export function ChallengeScreen({ onClose }: Props) {
  const { snapshot, updateProgress } = useHydration();
  const { progress, history, today, streak } = snapshot!;
  const { width } = useWindowDimensions();
  // 6 columns inside screen padding (24 * 2) and card padding (20 * 2), 8 pt gaps.
  const cellSize = Math.floor((Math.min(width, 520) - 48 - 40 - 5 * 8) / 6);
  const cellStyle = { width: cellSize, height: cellSize };
  const grid = progress.challengeStartDate ? challengeGrid(progress.challengeStartDate, history, today.date) : null;

  const start = () => {
    updateProgress({ challengeStartDate: today.date });
    analytics.track("challenge_joined", { restart: progress.challengeStartDate != null });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title} importantForAccessibility="no" accessibilityElementsHidden maxFontSizeMultiplier={MAX_FONT_SCALE}>
            🏆{" "}
          </Text>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {t("challenge.title")}
          </Text>
        </View>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" style={styles.closeButton}>
          <Text style={styles.close}>{t("common.close")}</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>{t("challenge.subtitle")}</Text>

        <Card theme={theme}>
          {grid ? (
            <>
              <Text style={styles.progress}>{t("challenge.progress", { done: grid.completed })}</Text>
              <View style={styles.grid}>
                {grid.days.map((d, i) => (
                  <View
                    key={d.date}
                    style={[
                      styles.cell,
                      cellStyle,
                      d.status === "done" && styles.done,
                      d.status === "missed" && styles.missed,
                      d.status === "today" && styles.today,
                    ]}
                    accessible
                    accessibilityLabel={t(`challenge.day.${d.status}`, { n: i + 1 })}
                  >
                    <Text
                      style={[styles.cellText, d.status === "done" && styles.doneText, d.status === "missed" && styles.missedText]}
                      maxFontSizeMultiplier={MAX_FONT_SCALE}
                    >
                      {d.status === "done" ? "✓" : d.status === "missed" ? "✕" : i + 1}
                    </Text>
                  </View>
                ))}
              </View>
              {grid.finished && (
                // One Text so the trophy never ends up alone on a line; the label skips it.
                <Text style={styles.finished} accessibilityLabel={t("challenge.finished")}>
                  {t("challenge.finished")} 🏆
                </Text>
              )}
              {grid.failed && <Text style={styles.failed}>{t("challenge.failed")}</Text>}
              {(grid.failed || grid.finished) && (
                <Button label={t("challenge.restart")} onPress={start} theme={theme} style={styles.cta} />
              )}
            </>
          ) : (
            <>
              <View style={styles.grid}>
                {Array.from({ length: 30 }, (_, i) => (
                  <View key={i} style={[styles.cell, cellStyle]}>
                    <Text style={styles.cellText}>{i + 1}</Text>
                  </View>
                ))}
              </View>
              <Button label={t("challenge.join")} onPress={start} theme={theme} style={styles.cta} />
            </>
          )}
        </Card>

        <Text style={styles.section}>{t("challenge.achievements")}</Text>
        <View style={styles.badges}>
          {ACHIEVEMENTS.map((days) => {
            const unlocked = progress.unlockedAchievements.includes(days);
            const pct = Math.min(streak / days, 1);
            return (
              <View key={days} style={[styles.badge, unlocked && styles.badgeOn]}>
                <Text style={[styles.badgeEmoji, !unlocked && styles.locked]} importantForAccessibility="no" accessibilityElementsHidden>{days >= 30 ? "🏆" : days >= 14 ? "🥇" : days >= 7 ? "🥈" : "🥉"}</Text>
                <Text style={styles.badgeDays}>{t("challenge.achievement", { days })}</Text>
                <Text style={styles.badgeState}>{unlocked ? t("challenge.unlocked") : `${Math.round(pct * 100)}%`}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: spacing.lg, paddingBottom: spacing.sm },
  titleRow: { flex: 1, flexDirection: "row", alignItems: "center" },
  title: { fontSize: 26, fontWeight: "800", color: theme.text },
  closeButton: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "flex-end" },
  close: { color: theme.action, fontWeight: "700", fontSize: 17 },
  content: { padding: spacing.lg, paddingTop: 0, paddingBottom: spacing.xl * 2 },
  subtitle: { color: theme.textSecondary, fontSize: 16, marginBottom: spacing.md },
  progress: { fontSize: 18, fontWeight: "700", color: theme.text, marginBottom: spacing.md },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  cell: {
    borderRadius: radius.md,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  done: { backgroundColor: theme.primary },
  missed: { backgroundColor: "#FEE2E2" },
  today: { borderWidth: 2, borderColor: theme.primary, backgroundColor: theme.primaryLight },
  cellText: { color: theme.textSecondary, fontWeight: "700" },
  doneText: { color: "#FFFFFF", fontSize: 18 },
  missedText: { color: theme.text },
  finished: { marginTop: spacing.md, fontSize: 16, fontWeight: "700", color: theme.successText, textAlign: "center" },
  failed: { marginTop: spacing.md, color: theme.textSecondary, textAlign: "center", lineHeight: 20 },
  cta: { marginTop: spacing.lg },
  section: { ...typography.section, color: theme.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm },
  badges: { flexDirection: "row", gap: spacing.sm },
  badge: { flex: 1, backgroundColor: theme.surface, borderRadius: radius.lg, padding: spacing.sm, alignItems: "center", borderWidth: 1, borderColor: theme.border },
  badgeOn: { borderColor: theme.streak, backgroundColor: theme.streakLight },
  badgeEmoji: { fontSize: 30 },
  locked: { opacity: 0.3 },
  badgeDays: { fontWeight: "700", color: theme.text, marginTop: 4 },
  badgeState: { fontSize: 12, color: theme.textSecondary, marginTop: 2 },
});
