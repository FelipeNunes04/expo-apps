import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import type { AppTheme } from "./theme";

type CardProps = {
  children: React.ReactNode;
  theme: AppTheme;
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, theme, style }: CardProps) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.text },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
});
