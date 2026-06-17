import { StyleSheet, Text, View } from "react-native";
import { Card, spacing, typography } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";

type Props = {
  theme: AppTheme;
  total: number;
  goal: number;
  remaining: number;
  progress: number;
};

export function ProgressCard({
  theme,
  total,
  goal,
  remaining,
  progress,
}: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <Text style={[styles.total, { color: theme.primary }]}>{total} ml</Text>
      <Text style={{ color: theme.textSecondary, marginBottom: spacing.md }}>
        Meta: {goal} ml · Faltam {remaining} ml
      </Text>
      <View style={[styles.track, { backgroundColor: theme.primaryLight }]}>
        <View
          style={[
            styles.fill,
            { backgroundColor: theme.primary, width: `${progress * 100}%` },
          ]}
        />
      </View>
      <Text style={[styles.percent, { color: theme.text }]}>
        {Math.round(progress * 100)}% da meta
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: "center", marginBottom: spacing.lg },
  total: { ...typography.large, marginBottom: spacing.xs },
  track: { width: "100%", height: 12, borderRadius: 6, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 6 },
  percent: { marginTop: spacing.sm, fontWeight: "600" },
});
