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
  atMin = false,
  atMax = false,
  label,
  icon,
  accessibilityName,
  large = false,
}: {
  value: string;
  onDecrement: () => void;
  onIncrement: () => void;
  atMin?: boolean;
  atMax?: boolean;
  label?: string;
  /** Decorative emoji shown before the label, hidden from screen readers. */
  icon?: string;
  /** What the − / + buttons change, when there is no visible label. */
  accessibilityName?: string;
  large?: boolean;
}) {
  const name = label ?? accessibilityName ?? value;
  return (
    <View style={styles.stepper}>
      {label ? (
        <View style={styles.stepperLabelRow}>
          {icon ? (
            <Text style={styles.stepperLabel} importantForAccessibility="no" accessibilityElementsHidden>
              {`${icon}  `}
            </Text>
          ) : null}
          <Text style={styles.stepperLabel}>{label}</Text>
        </View>
      ) : null}
      <View style={styles.stepperRow}>
        <RoundButton symbol="−" onPress={onDecrement} disabled={atMin} accessibilityLabel={t("common.decrease", { label: name })} />
        <Text
          style={[styles.stepperValue, large && styles.stepperValueLarge]}
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          {value}
        </Text>
        <RoundButton symbol="+" onPress={onIncrement} disabled={atMax} accessibilityLabel={t("common.increase", { label: name })} />
      </View>
    </View>
  );
}

function RoundButton({
  symbol,
  onPress,
  disabled = false,
  accessibilityLabel,
}: {
  symbol: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel: string;
}) {
  return (
    <Pressable
      onPress={() => {
        tick();
        onPress();
      }}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.round, disabled && styles.roundDisabled, pressed && { opacity: 0.7 }]}
    >
      <Text style={[styles.roundText, disabled && styles.roundTextDisabled]} maxFontSizeMultiplier={MAX_FONT_SCALE} importantForAccessibility="no">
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
  stepperLabelRow: { flexDirection: "row", alignItems: "center" },
  stepperLabel: { color: theme.textSecondary, fontWeight: "600", marginBottom: spacing.xs },
  stepperRow: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  stepperValue: { fontSize: 28, fontWeight: "700", color: theme.text, minWidth: 110, textAlign: "center", fontVariant: ["tabular-nums"] },
  stepperValueLarge: { fontSize: 40, minWidth: 160 },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.primaryLight, alignItems: "center", justifyContent: "center" },
  roundDisabled: { backgroundColor: theme.disabledBg },
  roundText: { fontSize: 26, color: theme.primaryDark, fontWeight: "600", marginTop: -2 },
  roundTextDisabled: { color: theme.disabledText },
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
