import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, radius, spacing, typography } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";

const TIP_PRESETS = [10, 15, 18, 20, 25];

type Props = {
  theme: AppTheme;
  selected: number;
  onSelect: (pct: number) => void;
};

export function TipPresets({ theme, selected, onSelect }: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>
        Gorjeta
      </Text>
      <View style={styles.row}>
        {TIP_PRESETS.map((pct) => (
          <Pressable
            key={pct}
            onPress={() => onSelect(pct)}
            style={[
              styles.preset,
              {
                backgroundColor:
                  selected === pct ? theme.primary : theme.primaryLight,
                borderColor: theme.primary,
              },
            ]}
          >
            <Text
              style={{
                color: selected === pct ? "#FFF" : theme.primary,
                fontWeight: "600",
              }}
            >
              {pct}%
            </Text>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  label: {
    ...typography.caption,
    marginBottom: spacing.sm,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  preset: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    minWidth: 56,
    alignItems: "center",
  },
});
