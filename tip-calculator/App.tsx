import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { spacing, themes, typography } from "../shared/src";
import { useTipCalculator } from "./src/hooks/useTipCalculator";
import { BillInput } from "./src/components/BillInput";
import { TipPresets } from "./src/components/TipPresets";
import { PeopleCounter } from "./src/components/PeopleCounter";
import { ResultCard } from "./src/components/ResultCard";

const theme = themes.tip;

export default function App() {
  const {
    billText,
    setBillText,
    tipPercent,
    setTipPercent,
    people,
    incrementPeople,
    decrementPeople,
    results,
  } = useTipCalculator();

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safe, { backgroundColor: theme.background }]}
      >
        <StatusBar style="dark" />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={[styles.title, { color: theme.text }]}>
              Calculadora de Gorjeta
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Divida a conta e calcule a gorjeta rapidamente
            </Text>

            <BillInput theme={theme} value={billText} onChange={setBillText} />
            <TipPresets
              theme={theme}
              selected={tipPercent}
              onSelect={setTipPercent}
            />
            <PeopleCounter
              theme={theme}
              people={people}
              onIncrement={incrementPeople}
              onDecrement={decrementPeople}
            />
            <ResultCard
              theme={theme}
              tipAmount={results.tipAmount}
              total={results.total}
              perPerson={results.perPerson}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  title: { ...typography.title, marginBottom: spacing.xs },
  subtitle: { ...typography.subtitle, marginBottom: spacing.lg },
});
