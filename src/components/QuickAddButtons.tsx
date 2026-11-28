import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { Unit } from "../../modules/hydration-core";
import { formatCup, ML_PER_OZ } from "../domain/hydration";
import { locale, t } from "../i18n";
import { Button, radius, spacing, theme } from "../ui";

type Props = {
  cupMl: number;
  unit: Unit;
  onAdd: (ml: number) => void;
};

export function QuickAddButtons({ cupMl, unit, onAdd }: Props) {
  const [customOpen, setCustomOpen] = useState(false);
  const amounts = Array.from(new Set([cupMl, 500, 750])).sort((a, b) => a - b).slice(0, 3);

  return (
    <View style={styles.row}>
      {amounts.map((ml) => (
        <Pressable
          key={ml}
          onPress={() => onAdd(ml)}
          accessibilityRole="button"
          accessibilityLabel={formatCup(ml, unit, locale)}
          style={({ pressed }) => [styles.btn, ml === cupMl && styles.primary, pressed && styles.pressed]}
        >
          <Text style={styles.emoji}>{ml <= 300 ? "🥛" : ml <= 600 ? "🥤" : "🍶"}</Text>
          <Text style={[styles.label, ml === cupMl && styles.primaryLabel]}>{formatCup(ml, unit, locale)}</Text>
        </Pressable>
      ))}
      <Pressable
        onPress={() => setCustomOpen(true)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.btn, styles.other, pressed && styles.pressed]}
      >
        <Text style={styles.emoji}>✏️</Text>
        <Text style={styles.label}>{t("home.custom")}</Text>
      </Pressable>
      <CustomAmountModal
        visible={customOpen}
        unit={unit}
        onClose={() => setCustomOpen(false)}
        onSubmit={(ml) => {
          setCustomOpen(false);
          onAdd(ml);
        }}
      />
    </View>
  );
}

function CustomAmountModal({
  visible,
  unit,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  unit: Unit;
  onClose: () => void;
  onSubmit: (ml: number) => void;
}) {
  const [text, setText] = useState("");
  const value = Number(text.replace(",", "."));
  const ml = unit === "oz" ? Math.round(value * ML_PER_OZ) : Math.round(value);
  const valid = Number.isFinite(ml) && ml > 0 && ml <= 3000;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} onShow={() => setText("")}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet}>
          <Text style={styles.sheetTitle}>{t("home.customTitle")}</Text>
          <View style={styles.inputRow}>
            <TextInput
              autoFocus
              value={text}
              onChangeText={setText}
              keyboardType="decimal-pad"
              placeholder={unit === "oz" ? "8" : "300"}
              placeholderTextColor={theme.muted}
              style={styles.input}
              returnKeyType="done"
              onSubmitEditing={() => valid && onSubmit(ml)}
            />
            <Text style={styles.unit}>{unit}</Text>
          </View>
          <Button label={t("common.save")} onPress={() => onSubmit(ml)} theme={theme} disabled={!valid} />
          <Button label={t("common.cancel")} onPress={onClose} theme={theme} variant="ghost" style={{ marginTop: spacing.sm }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm },
  btn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: "center",
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  primary: { backgroundColor: theme.primary, borderColor: theme.primary },
  other: { backgroundColor: theme.surface },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  emoji: { fontSize: 22, marginBottom: 4 },
  label: { color: theme.primaryDark, fontWeight: "700", fontSize: 15 },
  primaryLabel: { color: "#FFFFFF" },
  backdrop: { flex: 1, backgroundColor: "rgba(15,23,42,0.4)", justifyContent: "center", padding: spacing.lg },
  sheet: { backgroundColor: theme.surface, borderRadius: radius.xl, padding: spacing.lg },
  sheetTitle: { fontSize: 20, fontWeight: "700", color: theme.text, marginBottom: spacing.md },
  inputRow: { flexDirection: "row", alignItems: "center", marginBottom: spacing.md },
  input: {
    flex: 1,
    fontSize: 32,
    fontWeight: "700",
    color: theme.text,
    borderBottomWidth: 2,
    borderBottomColor: theme.primary,
    paddingVertical: spacing.sm,
  },
  unit: { fontSize: 22, color: theme.textSecondary, marginLeft: spacing.sm },
});
