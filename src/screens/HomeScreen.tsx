import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EntryList } from "../components/EntryList";
import { HealthSuggestionCard } from "../components/HealthSuggestionCard";
import { QuickAddButtons } from "../components/QuickAddButtons";
import { StreakCard } from "../components/StreakCard";
import { WaterGlass } from "../components/WaterGlass";
import { challengeGrid, formatAmount } from "../domain/hydration";
import { locale, t } from "../i18n";
import { useHydration } from "../state/HydrationProvider";
import { MAX_FONT_SCALE, radius, spacing, theme } from "../ui";

type Props = { onOpenSettings: () => void; onOpenChallenge: () => void };

export function HomeScreen({ onOpenSettings, onOpenChallenge }: Props) {
  const { snapshot, log, deleteEntry, notificationStatus } = useHydration();
  const { today, settings, streak, progress, history } = snapshot!;
  const unit = settings.unit;
  const pct = today.goalMl > 0 ? Math.round((today.totalMl / today.goalMl) * 100) : 0;
  const remaining = Math.max(today.goalMl - today.totalMl, 0);

  let challengeDay: number | null = null;
  if (progress.challengeStartDate) {
    const grid = challengeGrid(progress.challengeStartDate, history, today.date);
    if (!grid.failed && !grid.finished) {
      challengeDay = grid.days.findIndex((d) => d.status === "today" || d.status === "future") + 1 || null;
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {t("home.greeting")}
          </Text>
          <Pressable
            onPress={onOpenSettings}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t("settings.title")}
            style={styles.gear}
          >
            <Text style={styles.gearText} importantForAccessibility="no" accessibilityElementsHidden maxFontSizeMultiplier={1}>
              ⚙️
            </Text>
          </Pressable>
        </View>

        <View style={styles.glassWrap}>
          <WaterGlass
            progress={today.goalMl > 0 ? today.totalMl / today.goalMl : 0}
            title={formatAmount(today.totalMl, unit, locale)}
            subtitle={t("home.of", { goal: formatAmount(today.goalMl, unit, locale) })}
            caption={today.reached ? t("home.reached") : t("home.remaining", { amount: formatAmount(remaining, unit, locale) })}
          />
          <Text style={styles.percent}>{t("home.percent", { pct })}</Text>
        </View>

        {settings.notificationsEnabled && notificationStatus === "denied" && (
          <Pressable style={styles.banner} onPress={() => Linking.openSettings()} accessibilityRole="button">
            <View style={styles.row}>
              <Text style={styles.bannerTitle} importantForAccessibility="no" accessibilityElementsHidden>
                🔕{" "}
              </Text>
              <Text style={[styles.bannerTitle, styles.flex]}>{t("home.notificationsOffTitle")}</Text>
            </View>
            <Text style={styles.bannerBody}>
              {t(Platform.OS === "android" ? "home.notificationsOffBodyAndroid" : "home.notificationsOffBody")}
            </Text>
            <View style={styles.bannerLinkRow}>
              <Text style={[styles.bannerLink, styles.flexShrink]}>{t(Platform.OS === "android" ? "home.openSettingsAndroid" : "home.openSettings")}</Text>
              <Text style={styles.bannerLink} importantForAccessibility="no" accessibilityElementsHidden>
                {" "}›
              </Text>
            </View>
          </Pressable>
        )}

        <Text style={styles.section}>{t("home.quickAdd")}</Text>
        <QuickAddButtons cupMl={settings.cupMl} unit={unit} onAdd={(ml) => log(ml, "app")} />

        <HealthSuggestionCard />

        <StreakCard streak={streak} reachedToday={today.reached} challengeDay={challengeDay} onOpenChallenge={onOpenChallenge} />

        <EntryList entries={today.entries} unit={unit} onDelete={deleteEntry} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 28, fontWeight: "800", color: theme.text },
  gear: { width: 44, height: 44, borderRadius: 22, backgroundColor: theme.surface, alignItems: "center", justifyContent: "center" },
  gearText: { fontSize: 20 },
  glassWrap: { alignItems: "center", marginTop: spacing.lg, marginBottom: spacing.lg },
  percent: { marginTop: spacing.md, fontSize: 16, fontWeight: "700", color: theme.textSecondary },
  section: { fontSize: 13, fontWeight: "600", letterSpacing: 0.5, textTransform: "uppercase", color: theme.textSecondary, marginBottom: spacing.sm },
  banner: { backgroundColor: "#FEF3C7", borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.lg },
  row: { flexDirection: "row" },
  flex: { flex: 1 },
  bannerTitle: { fontWeight: "700", color: "#92400E", fontSize: 15 },
  bannerBody: { color: "#92400E", marginTop: 2 },
  flexShrink: { flexShrink: 1 },
  bannerLinkRow: { flexDirection: "row", alignItems: "center", marginTop: spacing.sm },
  bannerLink: { color: "#B45309", fontWeight: "700" },
});
