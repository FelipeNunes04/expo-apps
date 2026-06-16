import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Button, Card, getItem, setItem, spacing, themes, typography } from '../shared/src';

const theme = themes.water;
const STORAGE_KEY = '@water_tracker';
const QUICK_AMOUNTS = [250, 500, 750];
const DEFAULT_GOAL = 2000;

type DayData = {
  date: string;
  goal: number;
  entries: number[];
};

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function emptyDay(goal: number): DayData {
  return { date: todayKey(), goal, entries: [] };
}

export default function App() {
  const [data, setData] = useState<DayData>(emptyDay(DEFAULT_GOAL));

  const load = useCallback(async () => {
    const saved = await getItem<DayData>(STORAGE_KEY, emptyDay(DEFAULT_GOAL));
    if (saved.date === todayKey()) {
      setData(saved);
    } else {
      const fresh = emptyDay(saved.goal);
      setData(fresh);
      await setItem(STORAGE_KEY, fresh);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const total = data.entries.reduce((sum, n) => sum + n, 0);
  const progress = Math.min(total / data.goal, 1);
  const remaining = Math.max(data.goal - total, 0);

  const addWater = async (ml: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updated = { ...data, entries: [...data.entries, ml] };
    setData(updated);
    await setItem(STORAGE_KEY, updated);
  };

  const resetDay = async () => {
    const updated = emptyDay(data.goal);
    setData(updated);
    await setItem(STORAGE_KEY, updated);
  };

  const adjustGoal = async (delta: number) => {
    const goal = Math.max(500, data.goal + delta);
    const updated = { ...data, goal };
    setData(updated);
    await setItem(STORAGE_KEY, updated);
  };

  return (
    <SafeAreaProvider>
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>Contador de Água</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Acompanhe sua hidratação diária
        </Text>

        <Card theme={theme} style={styles.progressCard}>
          <Text style={[styles.total, { color: theme.primary }]}>{total} ml</Text>
          <Text style={{ color: theme.textSecondary, marginBottom: spacing.md }}>
            Meta: {data.goal} ml · Faltam {remaining} ml
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: theme.primaryLight }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: theme.primary, width: `${progress * 100}%` },
              ]}
            />
          </View>
          <Text style={[styles.percent, { color: theme.text }]}>
            {Math.round(progress * 100)}% da meta
          </Text>
        </Card>

        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Adicionar rápido</Text>
        <View style={styles.quickRow}>
          {QUICK_AMOUNTS.map((ml) => (
            <Pressable
              key={ml}
              onPress={() => addWater(ml)}
              style={[styles.quickBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.quickLabel}>+{ml}ml</Text>
            </Pressable>
          ))}
        </View>

        <Card theme={theme} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Meta diária</Text>
          <View style={styles.goalRow}>
            <Pressable onPress={() => adjustGoal(-250)} style={[styles.goalBtn, { backgroundColor: theme.primaryLight }]}>
              <Text style={{ color: theme.primary, fontSize: 20 }}>−</Text>
            </Pressable>
            <Text style={[styles.goalValue, { color: theme.text }]}>{data.goal} ml</Text>
            <Pressable onPress={() => adjustGoal(250)} style={[styles.goalBtn, { backgroundColor: theme.primaryLight }]}>
              <Text style={{ color: theme.primary, fontSize: 20 }}>+</Text>
            </Pressable>
          </View>
        </Card>

        {data.entries.length > 0 && (
          <Card theme={theme} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Hoje ({data.entries.length} registros)</Text>
            {data.entries.map((ml, i) => (
              <View key={`${i}-${ml}`} style={styles.entryRow}>
                <Text style={{ color: theme.text }}>+{ml} ml</Text>
              </View>
            ))}
          </Card>
        )}

        <Button label="Zerar dia" onPress={resetDay} theme={theme} variant="ghost" />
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
  progressCard: { alignItems: 'center', marginBottom: spacing.lg },
  total: { ...typography.large, marginBottom: spacing.xs },
  progressTrack: { width: '100%', height: 12, borderRadius: 6, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 6 },
  percent: { marginTop: spacing.sm, fontWeight: '600' },
  sectionTitle: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  quickRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  quickBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  quickLabel: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  section: { marginBottom: spacing.md },
  goalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  goalBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  goalValue: { fontSize: 22, fontWeight: '700', minWidth: 100, textAlign: 'center' },
  entryRow: { paddingVertical: spacing.xs, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E2E8F0' },
});
