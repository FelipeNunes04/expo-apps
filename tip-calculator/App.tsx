import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, radius, spacing, themes, typography } from '../shared/src';

const TIP_PRESETS = [10, 15, 18, 20, 25];
const theme = themes.tip;

function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function parseAmount(text: string): number {
  const normalized = text.replace(/\./g, '').replace(',', '.');
  const value = parseFloat(normalized);
  return Number.isFinite(value) ? value : 0;
}

export default function App() {
  const [billText, setBillText] = useState('');
  const [tipPercent, setTipPercent] = useState(15);
  const [people, setPeople] = useState(1);

  const bill = parseAmount(billText);
  const tipAmount = (bill * tipPercent) / 100;
  const total = bill + tipAmount;
  const perPerson = people > 0 ? total / people : total;

  const results = useMemo(
    () => ({ tipAmount, total, perPerson }),
    [tipAmount, total, perPerson],
  );

  return (
    <SafeAreaProvider>
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: theme.text }]}>Calculadora de Gorjeta</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Divida a conta e calcule a gorjeta rapidamente
          </Text>

          <Card theme={theme} style={styles.section}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Valor da conta</Text>
            <TextInput
              style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.background }]}
              placeholder="0,00"
              placeholderTextColor={theme.textSecondary}
              keyboardType="decimal-pad"
              value={billText}
              onChangeText={setBillText}
            />
          </Card>

          <Card theme={theme} style={styles.section}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Gorjeta</Text>
            <View style={styles.presetRow}>
              {TIP_PRESETS.map((pct) => (
                <Pressable
                  key={pct}
                  onPress={() => setTipPercent(pct)}
                  style={[
                    styles.preset,
                    {
                      backgroundColor: tipPercent === pct ? theme.primary : theme.primaryLight,
                      borderColor: theme.primary,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: tipPercent === pct ? '#FFF' : theme.primary,
                      fontWeight: '600',
                    }}
                  >
                    {pct}%
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>

          <Card theme={theme} style={styles.section}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Pessoas</Text>
            <View style={styles.peopleRow}>
              <Pressable
                onPress={() => setPeople((p) => Math.max(1, p - 1))}
                style={[styles.peopleBtn, { backgroundColor: theme.primaryLight }]}
              >
                <Text style={{ color: theme.primary, fontSize: 24, fontWeight: '600' }}>−</Text>
              </Pressable>
              <Text style={[styles.peopleCount, { color: theme.text }]}>{people}</Text>
              <Pressable
                onPress={() => setPeople((p) => p + 1)}
                style={[styles.peopleBtn, { backgroundColor: theme.primaryLight }]}
              >
                <Text style={{ color: theme.primary, fontSize: 24, fontWeight: '600' }}>+</Text>
              </Pressable>
            </View>
          </Card>

          <Card theme={theme} style={[styles.section, styles.resultCard]}>
            <View style={styles.resultRow}>
              <Text style={{ color: theme.textSecondary }}>Gorjeta</Text>
              <Text style={[styles.resultValue, { color: theme.text }]}>{formatCurrency(results.tipAmount)}</Text>
            </View>
            <View style={styles.resultRow}>
              <Text style={{ color: theme.textSecondary }}>Total</Text>
              <Text style={[styles.resultValue, { color: theme.text }]}>{formatCurrency(results.total)}</Text>
            </View>
            <View style={[styles.resultRow, styles.highlight]}>
              <Text style={{ color: theme.primary, fontWeight: '600' }}>Por pessoa</Text>
              <Text style={[styles.perPerson, { color: theme.primary }]}>{formatCurrency(results.perPerson)}</Text>
            </View>
          </Card>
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
  section: { marginBottom: spacing.md },
  label: { ...typography.caption, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    fontSize: 32,
    fontWeight: '700',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  preset: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    minWidth: 56,
    alignItems: 'center',
  },
  peopleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  peopleBtn: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peopleCount: { ...typography.large, minWidth: 48, textAlign: 'center' },
  resultCard: { marginTop: spacing.sm },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  resultValue: { fontSize: 18, fontWeight: '600' },
  highlight: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  perPerson: { fontSize: 28, fontWeight: '700' },
});
