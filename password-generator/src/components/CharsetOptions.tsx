import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, spacing, typography } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";
import type { Options } from "../types";

const LABELS: Record<keyof Options, string> = {
  lowercase: "Minúsculas (a-z)",
  uppercase: "Maiúsculas (A-Z)",
  numbers: "Números (0-9)",
  symbols: "Símbolos (!@#...)",
};

type Props = {
  theme: AppTheme;
  options: Options;
  onToggle: (key: keyof Options) => void;
};

export function CharsetOptions({ theme, options, onToggle }: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <Text style={[styles.title, { color: theme.textSecondary }]}>
        Caracteres
      </Text>
      {(Object.keys(options) as (keyof Options)[]).map((key) => (
        <Pressable key={key} onPress={() => onToggle(key)} style={styles.row}>
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: options[key] ? theme.primary : "transparent",
                borderColor: theme.primary,
              },
            ]}
          >
            {options[key] && (
              <Text style={[styles.checkmark, { color: theme.surface }]}>✓</Text>
            )}
          </View>
          <Text style={[styles.label, { color: theme.text }]}>{LABELS[key]}</Text>
        </Pressable>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  title: {
    ...typography.caption,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmark: {
    fontSize: 12,
  },
  label: {
    fontSize: 16,
  },
});
