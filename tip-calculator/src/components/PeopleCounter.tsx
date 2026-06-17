import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, radius, spacing, typography } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";

type Props = {
  theme: AppTheme;
  people: number;
  onIncrement: () => void;
  onDecrement: () => void;
};

export function PeopleCounter({
  theme,
  people,
  onIncrement,
  onDecrement,
}: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>
        Pessoas
      </Text>
      <View style={styles.row}>
        <Pressable
          onPress={onDecrement}
          style={[styles.btn, { backgroundColor: theme.primaryLight }]}
        >
          <Text
            style={{ color: theme.primary, fontSize: 24, fontWeight: "600" }}
          >
            −
          </Text>
        </Pressable>
        <Text style={[styles.count, { color: theme.text }]}>{people}</Text>
        <Pressable
          onPress={onIncrement}
          style={[styles.btn, { backgroundColor: theme.primaryLight }]}
        >
          <Text
            style={{ color: theme.primary, fontSize: 24, fontWeight: "600" }}
          >
            +
          </Text>
        </Pressable>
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
  },
  btn: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  count: { ...typography.large, minWidth: 48, textAlign: "center" },
});
