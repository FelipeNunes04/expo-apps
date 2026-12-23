import { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { MAX_FONT_SCALE, theme } from "../ui";

type Props = {
  progress: number;
  title: string;
  subtitle: string;
  caption: string;
  size?: number;
};

/** Round "glass" whose water level animates to `progress` (0..1). */
export function WaterGlass({ progress, title, subtitle, caption, size = 240 }: Props) {
  const [level] = useState(() => new Animated.Value(progress));
  const [wave] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(level, {
      toValue: Math.min(Math.max(progress, 0), 1),
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, level]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(wave, { toValue: 1, duration: 3200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [wave]);

  const height = level.interpolate({ inputRange: [0, 1], outputRange: [0, size] });
  const translateX = wave.interpolate({ inputRange: [0, 0.5, 1], outputRange: [-size * 0.25, 0, -size * 0.25] });
  // Plain value, NOT derived from `level`: the wave view is animated with the native driver
  // (translateX) and mixing a JS-driven `level` into it crashes the next level animation.
  const waveOpacity = progress > 0 ? 1 : 0;
  // The labels sit roughly between 35% and 65% of the height: switch to the on-water colours
  // as soon as the water reaches them (dark teal on the water was 1.5:1 at 45-55%).
  const filled = progress >= 0.38;

  return (
    <View
      style={[styles.glass, { width: size, height: size, borderRadius: size / 2 }]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${title}, ${subtitle}, ${caption}`}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(progress, 1) * 100) }}
    >
      <Animated.View style={[styles.water, { height }]}>
        <Animated.View
          style={[
            styles.wave,
            {
              width: size * 1.6,
              height: size * 0.18,
              top: -size * 0.07,
              borderRadius: size,
              opacity: waveOpacity,
              transform: [{ translateX }],
            },
          ]}
        />
      </Animated.View>
      <View style={styles.labels} pointerEvents="none">
        <Text style={[styles.title, filled && styles.onWater]} adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {title}
        </Text>
        <Text style={[styles.subtitle, filled && styles.onWaterSoft]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={MAX_FONT_SCALE}>{subtitle}</Text>
        <Text style={[styles.caption, filled && styles.onWaterSoft]} numberOfLines={2} adjustsFontSizeToFit maxFontSizeMultiplier={MAX_FONT_SCALE}>{caption}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  glass: {
    backgroundColor: theme.surface,
    borderWidth: 6,
    borderColor: theme.primaryLight,
    overflow: "hidden",
    alignSelf: "center",
    justifyContent: "flex-end",
    shadowColor: theme.primary,
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  water: { width: "100%", backgroundColor: theme.primary },
  // Close to the water colour so text crossing the waterline stays readable.
  wave: { position: "absolute", left: 0, backgroundColor: "#16A2BF" },
  labels: { position: "absolute", top: 0, left: 0, right: 0, bottom: "16%", alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  title: { fontSize: 44, fontWeight: "800", color: theme.primaryDark, fontVariant: ["tabular-nums"] },
  subtitle: { fontSize: 16, fontWeight: "600", color: theme.textSecondary, marginTop: 2 },
  caption: { fontSize: 14, fontWeight: "500", color: theme.textSecondary, marginTop: 6 },
  onWater: { color: "#FFFFFF", textShadowColor: "rgba(8,51,68,0.35)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  onWaterSoft: { color: "#E0FBFF", textShadowColor: "rgba(8,51,68,0.3)", textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
});
