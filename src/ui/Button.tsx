import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";
import { MAX_FONT_SCALE, type AppTheme } from "./theme";

type ButtonProps = {
  label: string;
  onPress: () => void;
  theme: AppTheme;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  theme,
  variant = "primary",
  disabled = false,
  style,
}: ButtonProps) {
  const isPrimary = variant === "primary";
  const isSecondary = variant === "secondary";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }: { pressed: boolean }) => [
        styles.base,
        isPrimary && { backgroundColor: theme.action },
        isSecondary && { backgroundColor: theme.primaryLight },
        variant === "ghost" && {
          backgroundColor: "transparent",
          borderWidth: 1,
          borderColor: theme.border,
        },
        pressed && { opacity: 0.85 },
        // Own colors instead of a 0.5 opacity, which made the label unreadable (1.9:1).
        disabled && isPrimary && { backgroundColor: theme.disabledBg },
        disabled && !isPrimary && { opacity: 0.6 },
        style,
      ]}
    >
      <Text
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        style={[
          styles.label,
          isPrimary && { color: theme.onAction },
          (isSecondary || variant === "ghost") && { color: theme.action },
          disabled && isPrimary && { color: theme.disabledText },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});
