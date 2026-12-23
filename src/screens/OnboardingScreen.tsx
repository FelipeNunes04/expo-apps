import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { analytics } from "../analytics";
import { useScreenView } from "../analytics/useScreenView";
import { Stepper } from "../components/Controls";
import { clamp, formatAmount, fromMinutes, goalFromWeight, KG_PER_LB, goalRange, MAX_GOAL_ML, MIN_GOAL_ML, toMinutes, weightRange } from "../domain/hydration";
import { locale, region, t } from "../i18n";
import { useHydration } from "../state/HydrationProvider";
import { Button, MAX_FONT_SCALE, radius, spacing, theme } from "../ui";

type Step = "weight" | "schedule" | "goal";

export function OnboardingScreen() {
  const { snapshot, updateSettings, updateOnboarding } = useHydration();
  const settings = snapshot!.settings;
  const existing = snapshot!.onboarding.mode === "schedule-only";
  const steps: Step[] = existing ? ["schedule"] : ["weight", "schedule", "goal"];
  const usesPounds = region === "US";

  const [index, setIndex] = useState(0);
  const [weightText, setWeightText] = useState("");
  const [wake, setWake] = useState(toMinutes(settings.wakeTime));
  const [sleep, setSleep] = useState(toMinutes(settings.sleepTime));
  const [goal, setGoal] = useState(settings.goalMl);
  const [goalFromWeightUsed, setGoalFromWeightUsed] = useState(false);

  const step = steps[index];
  useScreenView(`onboarding_${step}`);
  const parsed = Number(weightText.replace(",", "."));
  const weightKg = Number.isFinite(parsed) && parsed > 0 ? (usesPounds ? parsed * KG_PER_LB : parsed) : undefined;
  const weightValid = weightKg != null && weightKg >= 25 && weightKg <= 300;

  useEffect(() => {
    analytics.track("onboarding_started", { mode: existing ? "schedule_only" : "full" });
  }, [existing]);

  const next = () => {
    if (step === "weight" && weightValid) {
      setGoal(goalFromWeight(weightKg!));
      setGoalFromWeightUsed(true);
    }
    if (index < steps.length - 1) setIndex(index + 1);
    else finish();
  };

  const skipWeight = () => {
    setGoalFromWeightUsed(false);
    setIndex(index + 1);
  };

  const finish = () => {
    const patch = existing
      ? { wakeTime: fromMinutes(wake), sleepTime: fromMinutes(sleep) }
      : {
          wakeTime: fromMinutes(wake),
          sleepTime: fromMinutes(sleep),
          goalMl: goal,
          ...(weightValid && goalFromWeightUsed ? { weightKg: Math.round(weightKg! * 10) / 10 } : {}),
        };
    updateSettings(patch);
    updateOnboarding({ completed: true });
    analytics.track("onboarding_completed", {
      daily_goal_range: goalRange(existing ? settings.goalMl : goal),
      weight_range: weightRange(weightValid && goalFromWeightUsed ? weightKg : settings.weightKg),
      mode: existing ? "schedule_only" : "full",
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {steps.length > 1 && (
            <View style={styles.dots} accessibilityLabel={t("onboarding.step", { n: index + 1, total: steps.length })}>
              {steps.map((s, i) => (
                <View key={s} style={[styles.dot, i <= index && styles.dotActive]} />
              ))}
            </View>
          )}

          {step === "weight" && (
            <View>
              <Text style={styles.hero} importantForAccessibility="no" accessibilityElementsHidden>⚖️</Text>
              <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>{t("onboarding.weight.title")}</Text>
              <Text style={styles.subtitle}>{t("onboarding.weight.subtitle")}</Text>
              <View style={styles.weightRow}>
                <TextInput
                  value={weightText}
                  onChangeText={setWeightText}
                  keyboardType="decimal-pad"
                  placeholder={usesPounds ? "150" : "70"}
                  placeholderTextColor={theme.muted}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                  style={styles.weightInput}
                  autoFocus
                  accessibilityLabel={t("onboarding.weight.title")}
                />
                <Text style={styles.weightUnit}>{usesPounds ? t("onboarding.weight.unitLb") : t("onboarding.weight.unitKg")}</Text>
              </View>
            </View>
          )}

          {step === "schedule" && (
            <View>
              <Text style={styles.hero} importantForAccessibility="no" accessibilityElementsHidden>{existing ? "🔔" : "⏰"}</Text>
              <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>{existing ? t("onboarding.schedule.existingTitle") : t("onboarding.schedule.title")}</Text>
              <Text style={styles.subtitle}>
                {existing ? t("onboarding.schedule.existingSubtitle") : t("onboarding.schedule.subtitle")}
              </Text>
              <View style={styles.card}>
                <Stepper
                  icon="☀️"
                  label={t("onboarding.schedule.wake")}
                  value={fromMinutes(wake)}
                  onDecrement={() => setWake((w) => (w - 15 + 1440) % 1440)}
                  onIncrement={() => setWake((w) => (w + 15) % 1440)}
                />
                <View style={styles.divider} />
                <Stepper
                  icon="🌙"
                  label={t("onboarding.schedule.sleep")}
                  value={fromMinutes(sleep)}
                  onDecrement={() => setSleep((s) => (s - 15 + 1440) % 1440)}
                  onIncrement={() => setSleep((s) => (s + 15) % 1440)}
                />
              </View>
            </View>
          )}

          {step === "goal" && (
            <View>
              <Text style={styles.hero} importantForAccessibility="no" accessibilityElementsHidden>🎯</Text>
              <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>{t("onboarding.goal.title")}</Text>
              <Text style={styles.subtitle}>
                {goalFromWeightUsed ? t("onboarding.goal.fromWeight") : t("onboarding.goal.default")}
              </Text>
              <View style={styles.card}>
                <Stepper
                  large
                  accessibilityName={t("onboarding.goal.title")}
                  value={formatAmount(goal, settings.unit, locale)}
                  atMin={goal <= MIN_GOAL_ML}
                  atMax={goal >= MAX_GOAL_ML}
                  onDecrement={() => setGoal((g) => clamp(g - 100, MIN_GOAL_ML, MAX_GOAL_ML))}
                  onIncrement={() => setGoal((g) => clamp(g + 100, MIN_GOAL_ML, MAX_GOAL_ML))}
                />
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Button
            label={index === steps.length - 1 ? t("onboarding.goal.start") : t("common.continue")}
            onPress={next}
            theme={theme}
            disabled={step === "weight" && !weightValid}
          />
          {step === "weight" && (
            <Pressable onPress={skipWeight} style={styles.skip} accessibilityRole="button">
              <Text style={styles.skipText}>{t("onboarding.weight.skip")}</Text>
            </Pressable>
          )}
          {index > 0 && (
            <Pressable onPress={() => setIndex(index - 1)} style={styles.skip} accessibilityRole="button">
              <Text style={styles.skipText}>{t("common.back")}</Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.background },
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingTop: spacing.md },
  dots: { flexDirection: "row", gap: 6, marginBottom: spacing.xl },
  dot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: theme.border },
  dotActive: { backgroundColor: theme.primary },
  hero: { fontSize: 56, marginBottom: spacing.md },
  title: { fontSize: 30, fontWeight: "800", color: theme.text, marginBottom: spacing.sm },
  subtitle: { fontSize: 16, lineHeight: 23, color: theme.textSecondary, marginBottom: spacing.xl },
  weightRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "center" },
  weightInput: {
    fontSize: 64,
    fontWeight: "800",
    color: theme.primaryDark,
    minWidth: 160,
    textAlign: "center",
    borderBottomWidth: 3,
    borderBottomColor: theme.primary,
  },
  weightUnit: { fontSize: 28, fontWeight: "600", color: theme.textSecondary, marginLeft: spacing.sm },
  card: { backgroundColor: theme.surface, borderRadius: radius.xl, padding: spacing.lg, borderWidth: 1, borderColor: theme.border },
  divider: { height: 1, backgroundColor: theme.border, marginVertical: spacing.md },
  footer: { padding: spacing.lg, paddingBottom: spacing.md },
  skip: { alignItems: "center", paddingVertical: spacing.md },
  skipText: { color: theme.textSecondary, fontWeight: "600", fontSize: 15 },
});
