import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { t } from "../i18n";
import { MAX_FONT_SCALE, radius, spacing, theme } from "../ui";

const tick = () => Haptics.selectionAsync().catch(() => {});

/** − value + control, used for times, goal and weight. */
export function Stepper({
  value,
  onDecrement,
  onIncrement,
  label,
  large = false,
}: {
  value: string;
  onDecrement: () => void;
  onIncrement: () => void;
  label?: string;
  large?: boolean;
}) {
  return (
    <View style={styles.stepper}>
      {label ? <Text style={styles.stepperLabel}>{label}</Text> : null}
      <View style={styles.stepperRow}>
        <RoundButton symbol="−" onPress={onDecrement} accessibilityLabel={t("common.decrease", { label: label ?? value })} />
        <Text
          style={[styles.stepperValue, large && styles.stepperValueLarge]}
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {value}
        </Text>
        <RoundButton symbol="+" onPress={onIncrement} accessibilityLabel={t("common.increase", { label: label ?? value })} />
      </View>
    </View>
  );
}

function RoundButton({ symbol, onPress, accessibilityLabel }: { symbol: string; onPress: () => void; accessibilityLabel: string }) {
  return (
    <Pressable
      onPress={() => {
        tick();
        onPress();
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.round, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.roundText} maxFontSizeMultiplier={MAX_FONT_SCALE} importantForAccessibility="no">
        {symbol}
      </Text>
    </Pressable>
  );
}

/** Single-choice pill list. */
export function Chips<T extends string | number>({
  options,
  value,
  onChange,
  format,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  format: (v: T) => string;
}) {
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const selected = o === value;
        return (
          <Pressable
            key={String(o)}
            onPress={() => {
              if (!selected) tick();
              onChange(o);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{format(o)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: { alignItems: "center", marginVertical: spacing.sm },
  stepperLabel: { color: theme.textSecondary, fontWeight: "600", marginBottom: spacing.xs },
  stepperRow: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  stepperValue: { fontSize: 28, fontWeight: "700", color: theme.text, minWidth: 110, textAlign: "center", fontVariant: ["tabular-nums"] },
  stepperValueLarge: { fontSize: 40, minWidth: 160 },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.primaryLight, alignItems: "center", justifyContent: "center" },
  roundText: { fontSize: 26, color: theme.primaryDark, fontWeight: "600", marginTop: -2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
  },
  chipSelected: { backgroundColor: theme.action, borderColor: theme.action },
  chipText: { color: theme.action, fontWeight: "600" },
  chipTextSelected: { color: theme.onAction },
});
