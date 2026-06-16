import { useCallback, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { Button, Card, spacing, themes, typography } from '../shared/src';

const theme = themes.password;
const CHARSETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

type Options = {
  lowercase: boolean;
  uppercase: boolean;
  numbers: boolean;
  symbols: boolean;
};

function buildCharset(options: Options): string {
  let charset = '';
  if (options.lowercase) charset += CHARSETS.lowercase;
  if (options.uppercase) charset += CHARSETS.uppercase;
  if (options.numbers) charset += CHARSETS.numbers;
  if (options.symbols) charset += CHARSETS.symbols;
  return charset;
}

function generatePassword(length: number, options: Options): string {
  const charset = buildCharset(options);
  if (!charset) return '';

  const array = new Uint32Array(length);
  crypto.getRandomValues(array);

  return Array.from(array, (n) => charset[n % charset.length]).join('');
}

function strengthLabel(password: string, options: Options): { label: string; color: string } {
  if (!password) return { label: '—', color: theme.textSecondary };
  let score = 0;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (options.uppercase && options.lowercase) score++;
  if (options.numbers) score++;
  if (options.symbols) score++;

  if (score <= 2) return { label: 'Fraca', color: theme.danger };
  if (score <= 4) return { label: 'Média', color: '#D97706' };
  return { label: 'Forte', color: theme.success };
}

export default function App() {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState<Options>({
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true,
  });
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const toggle = (key: keyof Options) => {
    setOptions((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const enabled = Object.values(next).some(Boolean);
      return enabled ? next : prev;
    });
  };

  const handleGenerate = useCallback(() => {
    const next = generatePassword(length, options);
    setPassword(next);
    setCopied(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [length, options]);

  const handleCopy = async () => {
    if (!password) return;
    await Clipboard.setStringAsync(password);
    setCopied(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => setCopied(false), 2000);
  };

  const strength = strengthLabel(password, options);

  return (
    <SafeAreaProvider>
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>Gerador de Senhas</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Crie senhas seguras instantaneamente
        </Text>

        <Card theme={theme} style={styles.passwordCard}>
          <Text style={[styles.password, { color: theme.text }]} selectable>
            {password || 'Toque em Gerar'}
          </Text>
          <View style={styles.strengthRow}>
            <Text style={{ color: theme.textSecondary }}>Força:</Text>
            <Text style={{ color: strength.color, fontWeight: '700' }}>{strength.label}</Text>
          </View>
        </Card>

        <View style={styles.actions}>
          <Button label="Gerar" onPress={handleGenerate} theme={theme} style={styles.actionBtn} />
          <Button
            label={copied ? 'Copiado!' : 'Copiar'}
            onPress={handleCopy}
            theme={theme}
            variant="secondary"
            disabled={!password}
            style={styles.actionBtn}
          />
        </View>

        <Card theme={theme} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
            Tamanho: {length} caracteres
          </Text>
          <View style={styles.lengthRow}>
            <Pressable
              onPress={() => setLength((l) => Math.max(8, l - 1))}
              style={[styles.lengthBtn, { backgroundColor: theme.primaryLight }]}
            >
              <Text style={{ color: theme.primary, fontSize: 20 }}>−</Text>
            </Pressable>
            <Text style={[styles.lengthValue, { color: theme.text }]}>{length}</Text>
            <Pressable
              onPress={() => setLength((l) => Math.min(64, l + 1))}
              style={[styles.lengthBtn, { backgroundColor: theme.primaryLight }]}
            >
              <Text style={{ color: theme.primary, fontSize: 20 }}>+</Text>
            </Pressable>
          </View>
        </Card>

        <Card theme={theme} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Caracteres</Text>
          {(Object.keys(options) as (keyof Options)[]).map((key) => (
            <Pressable key={key} onPress={() => toggle(key)} style={styles.optionRow}>
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: options[key] ? theme.primary : 'transparent',
                    borderColor: theme.primary,
                  },
                ]}
              >
                {options[key] && <Text style={{ color: '#FFF', fontSize: 12 }}>✓</Text>}
              </View>
              <Text style={{ color: theme.text, fontSize: 16 }}>
                {key === 'lowercase' && 'Minúsculas (a-z)'}
                {key === 'uppercase' && 'Maiúsculas (A-Z)'}
                {key === 'numbers' && 'Números (0-9)'}
                {key === 'symbols' && 'Símbolos (!@#...)'}
              </Text>
            </Pressable>
          ))}
        </Card>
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
  passwordCard: { marginBottom: spacing.md },
  password: {
    fontSize: 20,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: spacing.sm,
  },
  strengthRow: { flexDirection: 'row', gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  actionBtn: { flex: 1 },
  section: { marginBottom: spacing.md },
  sectionTitle: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  lengthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  lengthBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  lengthValue: { fontSize: 28, fontWeight: '700', minWidth: 48, textAlign: 'center' },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});