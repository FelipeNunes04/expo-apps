import { StyleSheet, Text, TextInput } from "react-native";
import { Card, radius, spacing, typography } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";

type Props = {
  theme: AppTheme;
  value: string;
  onChange: (text: string) => void;
};

export function BillInput({ theme, value, onChange }: Props) {
  return (
    <Card theme={theme} style={styles.card}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>
        Valor da conta
      </Text>
      <TextInput
        style={[
          styles.input,
          {
            color: theme.text,
            borderColor: theme.border,
            backgroundColor: theme.background,
          },
        ]}
        placeholder="0,00"
        placeholderTextColor={theme.textSecondary}
        keyboardType="decimal-pad"
        value={value}
        onChangeText={onChange}
      />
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
  input: {
    fontSize: 32,
    fontWeight: "700",
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
});
