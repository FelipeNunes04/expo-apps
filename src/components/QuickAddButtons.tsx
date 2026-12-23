import { useState } from "react";
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import type { Unit } from "../../modules/hydration-core";
import { formatCup, ML_PER_OZ, quickAmounts } from "../domain/hydration";
import { locale, t } from "../i18n";
import { Button, MAX_FONT_SCALE, radius, spacing, theme } from "../ui";

type Props = {
  cupMl: number;
  unit: Unit;
  onAdd: (ml: number) => void;
};

export function QuickAddButtons({ cupMl, unit, onAdd }: Props) {
  const [customOpen, setCustomOpen] = useState(false);
  const amounts = quickAmounts(cupMl, unit);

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
          <Text style={styles.emoji} importantForAccessibility="no" accessibilityElementsHidden maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {ml <= 300 ? "🥛" : ml <= 600 ? "🥤" : "🍶"}
          </Text>
          <Text style={[styles.label, ml === cupMl && styles.primaryLabel]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={MAX_FONT_SCALE}>{formatCup(ml, unit, locale)}</Text>
        </Pressable>
      ))}
      <Pressable
        onPress={() => setCustomOpen(true)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.btn, styles.other, pressed && styles.pressed]}
      >
        <Text style={styles.emoji} importantForAccessibility="no" accessibilityElementsHidden maxFontSizeMultiplier={MAX_FONT_SCALE}>
          ✏️
        </Text>
        <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {t("home.custom")}
        </Text>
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
      <KeyboardAvoidingView style={styles.flex} behavior="padding">
        {/* Tapping outside closes; screen readers use Cancel or the escape gesture instead. */}
        <Pressable style={styles.backdrop} onPress={onClose} accessible={false} importantForAccessibility="no">
          <Pressable style={styles.sheet} accessible={false} accessibilityViewIsModal>
            <Text style={styles.sheetTitle} accessibilityRole="header">
              {t("home.customTitle")}
            </Text>
            <View style={styles.inputRow}>
              <TextInput
                autoFocus
                value={text}
                onChangeText={setText}
                keyboardType="decimal-pad"
                placeholder={unit === "oz" ? "8" : "300"}
                placeholderTextColor={theme.muted}
                accessibilityLabel={`${t("home.customTitle")} (${unit})`}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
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
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  primary: { backgroundColor: theme.action, borderColor: theme.action },
  other: { backgroundColor: theme.surface },
  pressed: { opacity: 0.8, transform: [{ scale: 0.97 }] },
  emoji: { fontSize: 22, marginBottom: 4 },
  label: { color: theme.action, fontWeight: "700", fontSize: 15 },
  primaryLabel: { color: theme.onAction },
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
