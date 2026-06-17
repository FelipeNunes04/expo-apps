import { Pressable, StyleSheet, Text, View } from "react-native";
import { spacing } from "../../../shared/src";
import type { AppTheme } from "../../../shared/src";

const QUICK_AMOUNTS = [250, 500, 750];

type Props = {
  theme: AppTheme;
  onAdd: (ml: number) => void;
};

export function QuickAddButtons({ theme, onAdd }: Props) {
  return (
    <View style={styles.row}>
      {QUICK_AMOUNTS.map((ml) => (
        <Pressable
          key={ml}
          onPress={() => onAdd(ml)}
          style={[styles.btn, { backgroundColor: theme.primary }]}
        >
          <Text style={styles.label}>+{ml}ml</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  btn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: "center",
  },
  label: { color: "#FFF", fontWeight: "700", fontSize: 16 },
});
