import { ScrollView, StyleSheet, Text } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Button, spacing, themes, typography } from "../shared/src";
import { useWaterTracker } from "./src/hooks/useWaterTracker";
import { ProgressCard } from "./src/components/ProgressCard";
import { QuickAddButtons } from "./src/components/QuickAddButtons";
import { GoalAdjuster } from "./src/components/GoalAdjuster";
import { EntryList } from "./src/components/EntryList";

const theme = themes.water;

export default function App() {
  const { data, total, progress, remaining, addWater, resetDay, adjustGoal } =
    useWaterTracker();

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safe, { backgroundColor: theme.background }]}
      >
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>
            Contador de Água
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Acompanhe sua hidratação diária
          </Text>

          <ProgressCard
            theme={theme}
            total={total}
            goal={data.goal}
            remaining={remaining}
            progress={progress}
          />

          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Adicionar rápido
          </Text>
          <QuickAddButtons theme={theme} onAdd={addWater} />

          <GoalAdjuster theme={theme} goal={data.goal} onAdjust={adjustGoal} />

          <EntryList theme={theme} entries={data.entries} />

          <Button
            label="Zerar dia"
            onPress={resetDay}
            theme={theme}
            variant="ghost"
          />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { ...typography.title, marginBottom: spacing.xs },
  subtitle: { ...typography.subtitle, marginBottom: spacing.lg },
  sectionTitle: {
    ...typography.caption,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
});
