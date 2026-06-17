import { ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { Button, spacing, themes, typography } from "../shared/src";
import { usePasswordGenerator } from "./src/hooks/usePasswordGenerator";
import { PasswordDisplay } from "./src/components/PasswordDisplay";
import { LengthControl } from "./src/components/LengthControl";
import { CharsetOptions } from "./src/components/CharsetOptions";
import { strengthLabel } from "./src/utils/password";

const theme = themes.password;

export default function App() {
  const {
    length,
    options,
    password,
    copied,
    toggle,
    handleGenerate,
    handleCopy,
    incrementLength,
    decrementLength,
  } = usePasswordGenerator();

  const strength = strengthLabel(password, options);

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safe, { backgroundColor: theme.background }]}
      >
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={[styles.title, { color: theme.text }]}>
            Gerador de Senhas
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Crie senhas seguras instantaneamente
          </Text>

          <PasswordDisplay
            theme={theme}
            password={password}
            strengthLabel={strength.label}
            strengthColor={strength.color}
          />

          <View style={styles.actions}>
            <Button
              label="Gerar"
              onPress={handleGenerate}
              theme={theme}
              style={styles.actionBtn}
            />
            <Button
              label={copied ? "Copiado!" : "Copiar"}
              onPress={handleCopy}
              theme={theme}
              variant="secondary"
              disabled={!password}
              style={styles.actionBtn}
            />
          </View>

          <LengthControl
            theme={theme}
            length={length}
            onIncrement={incrementLength}
            onDecrement={decrementLength}
          />

          <CharsetOptions theme={theme} options={options} onToggle={toggle} />
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { ...typography.title, marginBottom: spacing.xs },
  subtitle: { ...typography.subtitle, marginBottom: spacing.lg },
  actions: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  actionBtn: { flex: 1 },
});
