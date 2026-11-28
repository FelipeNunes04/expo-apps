import { Pressable, StyleSheet, Text, View } from "react-native";
import { radius, spacing, theme } from "../ui";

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
        <RoundButton symbol="−" onPress={onDecrement} accessibilityLabel={`${label ?? ""} −`} />
        <Text style={[styles.stepperValue, large && styles.stepperValueLarge]} accessibilityLiveRegion="polite">
          {value}
        </Text>
        <RoundButton symbol="+" onPress={onIncrement} accessibilityLabel={`${label ?? ""} +`} />
      </View>
    </View>
  );
}

function RoundButton({ symbol, onPress, accessibilityLabel }: { symbol: string; onPress: () => void; accessibilityLabel: string }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.round, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.roundText}>{symbol}</Text>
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
            onPress={() => onChange(o)}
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
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
  },
  chipSelected: { backgroundColor: theme.primary, borderColor: theme.primary },
  chipText: { color: theme.primaryDark, fontWeight: "600" },
  chipTextSelected: { color: "#FFFFFF" },
});
