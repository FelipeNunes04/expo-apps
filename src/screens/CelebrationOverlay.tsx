import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Dimensions, Easing, Modal, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { LogResult } from "../../modules/hydration-core";
import { formatAmount } from "../domain/hydration";
import { locale, t } from "../i18n";
import { Button, MAX_FONT_SCALE, radius, spacing, theme } from "../ui";

const DROPS = 18;
const { width: W, height: H } = Dimensions.get("window");

/** Shown when the daily goal is reached (once per day). */
export function CelebrationOverlay({ result, onClose }: { result: LogResult | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [reduceMotion, setReduceMotion] = useState<boolean | null>(null);
  const [scale] = useState(() => new Animated.Value(0.6));
  const [fall] = useState(() => Array.from({ length: DROPS }, () => new Animated.Value(0)));
  const [seeds] = useState(() =>
    Array.from({ length: DROPS }, (_, i) => ({
      x: (i / DROPS) * W + Math.random() * 20,
      delay: Math.random() * 600,
      size: 18 + Math.random() * 18,
    })),
  );

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => alive && setReduceMotion(v))
      .catch(() => alive && setReduceMotion(false));
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    // Wait until the Reduce Motion setting is known so nothing starts moving by mistake.
    if (!result || reduceMotion === null) return;
    // Reduce Motion: no falling drops and no scale spring, only the Modal's fade.
    if (reduceMotion) {
      scale.setValue(1);
      return;
    }
    scale.setValue(0.6);
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }).start();
    fall.forEach((v, i) => {
      v.setValue(0);
      Animated.timing(v, { toValue: 1, duration: 2200, delay: seeds[i].delay, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
    });
    return () => {
      scale.stopAnimation();
      fall.forEach((v) => v.stopAnimation());
    };
  }, [result, reduceMotion, scale, fall, seeds]);

  if (!result) return null;
  const s = result.snapshot;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={[
          styles.backdrop,
          { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        {reduceMotion === false &&
          fall.map((v, i) => (
            <Animated.Text
              key={i}
              importantForAccessibility="no"
              accessibilityElementsHidden
              style={[
                styles.drop,
                {
                  left: seeds[i].x,
                  fontSize: seeds[i].size,
                  transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-60, H + 60] }) }],
                },
              ]}
            >
              💧
            </Animated.Text>
          ))}
        <Animated.View style={[styles.card, { transform: [{ scale }] }]} accessibilityViewIsModal>
          <Text style={styles.trophy} importantForAccessibility="no" accessibilityElementsHidden>
            🎉
          </Text>
          <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {t("celebration.title")}
          </Text>
          <Text style={styles.body}>{t("celebration.body", { amount: formatAmount(s.today.totalMl, s.settings.unit, locale) })}</Text>
          {result.streak > 0 && (
            <View style={styles.streakRow}>
              <Text style={styles.streak} importantForAccessibility="no" accessibilityElementsHidden>
                🔥{" "}
              </Text>
              <Text style={[styles.streak, styles.shrink]}>{t("celebration.streak", { count: result.streak })}</Text>
            </View>
          )}
          {result.unlockedAchievement != null && (
            <View style={[styles.achievement, styles.achievementRow]}>
              <Text style={styles.achievementText} importantForAccessibility="no" accessibilityElementsHidden>
                🏅{" "}
              </Text>
              <Text style={[styles.achievementText, styles.shrink]}>{t("celebration.achievement", { days: result.unlockedAchievement })}</Text>
            </View>
          )}
          <Button label={t("celebration.cta")} onPress={onClose} theme={theme} style={styles.cta} />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(8,51,68,0.55)", alignItems: "center", justifyContent: "center", padding: spacing.lg },
  drop: { position: "absolute", top: 0 },
  card: { width: "100%", maxWidth: 380, backgroundColor: theme.surface, borderRadius: radius.xl, padding: spacing.lg, alignItems: "center" },
  trophy: { fontSize: 64 },
  title: { fontSize: 30, fontWeight: "800", color: theme.text, marginTop: spacing.sm },
  body: { fontSize: 17, color: theme.textSecondary, marginTop: spacing.xs },
  streakRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: spacing.md },
  streak: { fontSize: 20, fontWeight: "700", color: theme.streakText },
  shrink: { flexShrink: 1 },
  achievementRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  achievement: { marginTop: spacing.md, backgroundColor: theme.streakLight, borderRadius: radius.md, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  achievementText: { color: "#9A3412", fontWeight: "700", textAlign: "center" },
  cta: { alignSelf: "stretch", marginTop: spacing.lg },
});
