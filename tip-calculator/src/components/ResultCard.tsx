import { StyleSheet, Text, View } from "react-native";
import { Card, spacing } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";
import { formatCurrency } from "../utils/currency";

type Props = {
  theme: AppTheme;
  tipAmount: number;
  total: number;
  perPerson: number;
};

export function ResultCard({ theme, tipAmount, total, perPerson }: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <View style={styles.row}>
        <Text style={{ color: theme.textSecondary }}>Gorjeta</Text>
        <Text style={[styles.value, { color: theme.text }]}>
          {formatCurrency(tipAmount)}
        </Text>
      </View>
      <View style={styles.row}>
        <Text style={{ color: theme.textSecondary }}>Total</Text>
        <Text style={[styles.value, { color: theme.text }]}>
          {formatCurrency(total)}
        </Text>
      </View>
      <View style={[styles.row, styles.highlight]}>
        <Text style={{ color: theme.primary, fontWeight: "600" }}>
          Por pessoa
        </Text>
        <Text style={[styles.perPerson, { color: theme.primary }]}>
          {formatCurrency(perPerson)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.sm },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  value: { fontSize: 18, fontWeight: "600" },
  highlight: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  perPerson: { fontSize: 28, fontWeight: "700" },
});
