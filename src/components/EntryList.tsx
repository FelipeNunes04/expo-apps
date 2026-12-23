import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import type { Entry, Unit } from "../../modules/hydration-core";
import { formatAmount } from "../domain/hydration";
import { locale, t } from "../i18n";
import { Card, spacing, theme, typography } from "../ui";

type Props = {
  entries: Entry[];
  unit: Unit;
  onDelete: (id: string) => void;
};

function time(ts: number) {
  return new Date(ts).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
}

export function EntryList({ entries, unit, onDelete }: Props) {
  const confirmDelete = (e: Entry) =>
    Alert.alert(t("home.deleteTitle"), t("home.deleteMessage", { amount: formatAmount(e.ml, unit, locale), time: time(e.ts) }), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("common.delete"), style: "destructive", onPress: () => onDelete(e.id) },
    ]);

  return (
    <Card theme={theme} style={styles.card}>
      <Text style={styles.title}>{t("home.today", { count: entries.length })}</Text>
      {entries.length === 0 ? (
        <Text style={styles.empty}>{t("home.empty")}</Text>
      ) : (
        entries.map((e, i) => {
          const source = t(`home.source.${e.source}`);
          return (
            <View key={e.id} style={[styles.row, i === entries.length - 1 && styles.last]}>
              <Text style={styles.drop} importantForAccessibility="no" accessibilityElementsHidden>
                💧
              </Text>
              <View style={styles.main}>
                <Text style={styles.amount}>{formatAmount(e.ml, unit, locale)}</Text>
                <Text style={styles.meta}>
                  {time(e.ts)}
                  {source && source !== `home.source.${e.source}` ? ` · ${source}` : ""}
                </Text>
              </View>
              <Pressable
                onPress={() => confirmDelete(e)}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={`${t("common.delete")}: ${formatAmount(e.ml, unit, locale)}, ${time(e.ts)}`}
                style={styles.delete}
              >
                <Text style={styles.deleteText} importantForAccessibility="no">
                  ✕
                </Text>
              </Pressable>
            </View>
          );
        })
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: spacing.md },
  title: { ...typography.section, color: theme.textSecondary, marginBottom: spacing.sm },
  empty: { color: theme.textSecondary, ...typography.body },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
  },
  last: { borderBottomWidth: 0 },
  drop: { fontSize: 18, marginRight: spacing.sm },
  main: { flex: 1 },
  amount: { color: theme.text, fontWeight: "700", fontSize: 16 },
  meta: { color: theme.textSecondary, fontSize: 13, marginTop: 1 },
  delete: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: "#F1F5F9" },
  deleteText: { color: theme.disabledText, fontSize: 13, fontWeight: "700" },
});
