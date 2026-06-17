import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, spacing, typography } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";

type Props = {
  theme: AppTheme;
  length: number;
  onIncrement: () => void;
  onDecrement: () => void;
};

export function LengthControl({
  theme,
  length,
  onIncrement,
  onDecrement,
}: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <Text style={[styles.title, { color: theme.textSecondary }]}>
        Tamanho: {length} caracteres
      </Text>
      <View style={styles.row}>
        <Pressable
          onPress={onDecrement}
          style={[styles.btn, { backgroundColor: theme.primaryLight }]}
        >
          <Text style={{ color: theme.primary, fontSize: 20 }}>−</Text>
        </Pressable>
        <Text style={[styles.value, { color: theme.text }]}>{length}</Text>
        <Pressable
          onPress={onIncrement}
          style={[styles.btn, { backgroundColor: theme.primaryLight }]}
        >
          <Text style={{ color: theme.primary, fontSize: 20 }}>+</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  title: {
    ...typography.caption,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
  },
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  value: { fontSize: 28, fontWeight: "700", minWidth: 48, textAlign: "center" },
});
