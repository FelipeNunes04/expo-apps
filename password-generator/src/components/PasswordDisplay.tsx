import { Platform, StyleSheet, Text, View } from "react-native";
import { Card, spacing } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";

type Props = {
  theme: AppTheme;
  password: string;
  strengthLabel: string;
  strengthColor: string;
};

export function PasswordDisplay({
  theme,
  password,
  strengthLabel,
  strengthColor,
}: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <Text style={[styles.password, { color: theme.text }]} selectable>
        {password || "Toque em Gerar"}
      </Text>
      <View style={styles.strengthRow}>
        <Text style={{ color: theme.textSecondary }}>Força:</Text>
        <Text style={{ color: strengthColor, fontWeight: "700" }}>
          {strengthLabel}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  password: {
    fontSize: 20,
    fontWeight: "600",
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    marginBottom: spacing.sm,
  },
  strengthRow: { flexDirection: "row", gap: spacing.sm },
});
