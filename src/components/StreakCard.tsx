import { Pressable, StyleSheet, Text, View } from "react-native";
import { t } from "../i18n";
import { Card, radius, spacing, theme } from "../ui";

type Props = {
  streak: number;
  reachedToday: boolean;
  challengeDay: number | null;
  onOpenChallenge: () => void;
};

export function StreakCard({ streak, reachedToday, challengeDay, onOpenChallenge }: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.flame, streak === 0 && styles.flameOff]}>
          <Text style={styles.flameEmoji} importantForAccessibility="no" accessibilityElementsHidden>
            🔥
          </Text>
        </View>
        <View style={styles.main}>
          <Text style={styles.count}>{streak > 0 ? t("home.streak", { count: streak }) : t("home.streakZero")}</Text>
          {streak > 0 && !reachedToday && <Text style={styles.hint}>{t("home.streakHint")}</Text>}
        </View>
      </View>
      <Pressable
        onPress={onOpenChallenge}
        accessibilityRole="button"
        style={({ pressed }) => [styles.challenge, pressed && { opacity: 0.85 }]}
      >
        <View style={styles.challengeLeft}>
          <Text style={styles.challengeText} importantForAccessibility="no" accessibilityElementsHidden>
            🏆{" "}
          </Text>
          <Text style={[styles.challengeText, styles.shrink]}>
            {challengeDay ? t("home.challengeCtaJoined", { day: challengeDay }) : t("home.challengeCta")}
          </Text>
        </View>
        <Text style={styles.chevron} importantForAccessibility="no" accessibilityElementsHidden>
          ›
        </Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.lg },
  row: { flexDirection: "row", alignItems: "center" },
  flame: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.streakLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
  },
  flameOff: { opacity: 0.45 },
  flameEmoji: { fontSize: 24 },
  main: { flex: 1 },
  count: { fontSize: 17, fontWeight: "700", color: theme.text },
  hint: { fontSize: 13, color: theme.textSecondary, marginTop: 2 },
  challenge: {
    marginTop: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: theme.primaryLight,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  shrink: { flexShrink: 1 },
  challengeLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  challengeText: { color: theme.primaryDark, fontWeight: "700", fontSize: 15 },
  chevron: { color: theme.primaryDark, fontSize: 22, fontWeight: "600" },
});
