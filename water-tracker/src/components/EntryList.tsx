import { StyleSheet, Text, View } from "react-native";
import { Card, spacing, typography } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";

type Props = {
  theme: AppTheme;
  entries: number[];
};

export function EntryList({ theme, entries }: Props) {
  if (entries.length === 0) return null;

  return (
    <Card theme={theme} style={styles.card}>
      <Text style={[styles.title, { color: theme.textSecondary }]}>
        Hoje ({entries.length} registros)
      </Text>
      {entries.map((ml, i) => (
        <View key={`${i}-${ml}`} style={styles.row}>
          <Text style={{ color: theme.text }}>+{ml} ml</Text>
        </View>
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
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E2E8F0",
  },
});
