import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Clipboard from "expo-clipboard";
import { HydrationCore } from "../../modules/hydration-core";
import { analytics } from "../analytics";
import { region, t } from "../i18n";
import {
  initialTipState,
  PIX_KEY,
  REFUND_URL,
  SUPPORT_EMAIL,
  supportChannel,
  TIP_PRODUCT_IDS,
  tipReducer,
} from "../support/tips";
import { Button, Card, radius, spacing, theme, typography } from "../ui";

type Props = { onClose: () => void };

const SOURCE = "settings";
const platform = Platform.OS;

export function SupportScreen({ onClose }: Props) {
  const channel = supportChannel(Platform.OS, region);

  useEffect(() => {
    analytics.track("support_viewed", { source: SOURCE, platform });
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {t("support.title")}
        </Text>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" style={styles.closeButton}>
          <Text style={styles.close}>{t("common.close")}</Text>
        </Pressable>
      </View>
      {channel === "pix_android" ? <PixSupport /> : <AppStoreTips onClose={onClose} />}
    </SafeAreaView>
  );
}

function AppStoreTips({ onClose }: Props) {
  const [state, dispatch] = useReducer(tipReducer, initialTipState);
  const buyingRef = useRef<string | null>(null);

  const load = useCallback(() => {
    if (!HydrationCore.canMakePayments()) {
      dispatch({ type: "blocked" });
      return;
    }
    dispatch({ type: "load" });
    HydrationCore.getTipProducts(TIP_PRODUCT_IDS).then((result) => dispatch({ type: "loaded", result }));
  }, []);

  useEffect(load, [load]);

  // Approved after a "pending" result (Ask to Buy). The native side already reported the event.
  useEffect(() => {
    const sub = HydrationCore.addTipListener(() => dispatch({ type: "completed" }));
    return () => sub?.remove();
  }, []);

  const buy = async (id: string) => {
    if (buyingRef.current) return;
    buyingRef.current = id;
    dispatch({ type: "buy", id });
    analytics.track("support_clicked", { channel: "in_app_purchase", product: id, source: SOURCE });
    const result = await HydrationCore.purchaseTip(id);
    buyingRef.current = null;
    dispatch({ type: "result", result });
    if (result.status === "success") analytics.track("support_completed", { product: id, platform });
    else if (result.status === "cancelled") analytics.track("support_canceled", { product: id, platform });
    else if (result.status === "error") analytics.track("support_error", { product: id, platform, code: result.code ?? "unknown" });
  };

  if (state.thanks) {
    return (
      <View style={styles.thanks} accessibilityLiveRegion="polite">
        <Text style={styles.thanksEmoji} accessible={false}>
          💧
        </Text>
        <Text style={styles.thanksTitle} accessibilityRole="header">
          {t("support.thanksTitle")}
        </Text>
        <Text style={styles.thanksBody}>{t("support.thanksBody")}</Text>
        <Button label={t("common.close")} onPress={onClose} theme={theme} style={styles.thanksButton} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.body}>{t("support.body")}</Text>

      <Card theme={theme}>
        {state.phase === "loading" && (
          <View style={styles.center}>
            <ActivityIndicator color={theme.primary} />
            <Text style={styles.muted}>{t("support.loading")}</Text>
          </View>
        )}
        {state.phase === "blocked" && <Text style={styles.message}>{t("support.blocked")}</Text>}
        {(state.phase === "error" || state.phase === "unavailable") && (
          <>
            <Text style={styles.message}>{t(state.phase === "error" ? "support.loadError" : "support.unavailable")}</Text>
            <Button label={t("support.retry")} onPress={load} theme={theme} variant="secondary" style={styles.retry} />
          </>
        )}
        {state.phase === "ready" &&
          state.products.map((p, i) => {
            const busy = state.buying === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => buy(p.id)}
                disabled={state.buying !== null}
                accessibilityRole="button"
                accessibilityLabel={`${p.name}, ${p.price}`}
                accessibilityState={{ disabled: state.buying !== null, busy }}
                style={({ pressed }) => [
                  styles.tip,
                  i > 0 && styles.tipSpaced,
                  pressed && styles.pressed,
                  state.buying !== null && !busy && styles.dimmed,
                ]}
              >
                <Text style={styles.tipName}>{p.name}</Text>
                {busy ? <ActivityIndicator color={theme.primary} /> : <Text style={styles.tipPrice}>{p.price}</Text>}
              </Pressable>
            );
          })}
        {state.notice === "pending" && <Text style={styles.notice}>{t("support.pending")}</Text>}
        {state.notice === "error" && <Text style={[styles.notice, styles.error]}>{t("support.error")}</Text>}
      </Card>

      <Text style={styles.footer}>
        {t("support.refund")}{" "}
        <Text style={styles.link} onPress={() => Linking.openURL(REFUND_URL)} accessibilityRole="link">
          reportaproblem.apple.com
        </Text>
      </Text>
      <ContactLine />
    </ScrollView>
  );
}

function PixSupport() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    await Clipboard.setStringAsync(PIX_KEY);
    analytics.track("support_clicked", { channel: "pix_android", source: SOURCE });
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.body}>{t("support.body")}</Text>
      <Card theme={theme}>
        <Pressable
          onPress={copy}
          accessibilityRole="button"
          accessibilityLabel={`${t("support.pixLabel")}: ${PIX_KEY}. ${t(copied ? "support.pixCopied" : "support.pixCopy")}`}
          style={({ pressed }) => [styles.pix, pressed && styles.pressed]}
        >
          <Text style={styles.muted}>{t("support.pixLabel")}</Text>
          <Text style={styles.pixKey}>{PIX_KEY}</Text>
          <Text style={styles.pixHint}>{t(copied ? "support.pixCopied" : "support.pixCopy")}</Text>
        </Pressable>
        <Text style={styles.notice}>{t("support.pixHow")}</Text>
      </Card>
      <ContactLine />
    </ScrollView>
  );
}

function ContactLine() {
  return (
    <Text style={styles.footer}>
      {t("support.contact")}{" "}
      <Text style={styles.link} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} accessibilityRole="link">
        {SUPPORT_EMAIL}
      </Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: theme.background },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: spacing.lg, paddingBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: "800", color: theme.text, flex: 1 },
  closeButton: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "flex-end" },
  close: { color: theme.action, fontWeight: "700", fontSize: 17 },
  content: { padding: spacing.lg, paddingTop: 0, paddingBottom: spacing.xl * 2 },
  body: { ...typography.body, fontSize: 16, lineHeight: 23, color: theme.text, marginBottom: spacing.lg },
  center: { alignItems: "center", gap: spacing.sm, paddingVertical: spacing.md },
  muted: { color: theme.textSecondary, fontSize: 13 },
  message: { color: theme.text, fontSize: 15, lineHeight: 21 },
  retry: { marginTop: spacing.md },
  tip: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: theme.primaryLight,
  },
  tipSpaced: { marginTop: spacing.sm },
  tipName: { color: theme.text, fontSize: 16, fontWeight: "700", flexShrink: 1 },
  tipPrice: { color: theme.action, fontSize: 16, fontWeight: "800" },
  pressed: { opacity: 0.7 },
  dimmed: { opacity: 0.5 },
  notice: { color: theme.textSecondary, fontSize: 14, lineHeight: 20, marginTop: spacing.md },
  error: { color: "#B91C1C" },
  footer: { color: theme.textSecondary, fontSize: 13, lineHeight: 19, marginTop: spacing.lg },
  link: { color: theme.action, fontWeight: "700" },
  pix: { minHeight: 56 },
  pixKey: { color: theme.text, fontSize: 17, fontWeight: "700", marginTop: spacing.xs },
  pixHint: { color: theme.action, fontSize: 14, fontWeight: "700", marginTop: spacing.xs },
  thanks: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  thanksEmoji: { fontSize: 64 },
  thanksTitle: { fontSize: 26, fontWeight: "800", color: theme.text, marginTop: spacing.md, textAlign: "center" },
  thanksBody: { fontSize: 16, lineHeight: 23, color: theme.textSecondary, marginTop: spacing.sm, textAlign: "center" },
  thanksButton: { marginTop: spacing.xl, alignSelf: "stretch" },
});
