// Zikirmatik ekranı
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Dhikr, TESBIHAT, todayStr, useDhikr } from '@/lib/dhikr';
import { useT } from '@/lib/i18n';
import { colors, radius, space } from '@/lib/theme';

export default function DhikrScreen() {
  const { state, all, active, count, increment, undo, reset, select, addCustom, removeCustom, setOption } = useDhikr();
  const { t, lang } = useT();
  const read = (d: Dhikr) => (lang === 'de' && d.readingDe) || d.reading;
  const meaning = (d: Dhikr) => (d.custom ? t.dhikr.customMeaning : (lang === 'de' && d.meaningDe) || d.meaning);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('100');

  const inRound = count % active.target;
  const shown = count > 0 && inRound === 0 ? active.target : inRound;
  const rounds = Math.floor(count / active.target);
  const progress = shown / active.target;

  const tap = () => {
    const result = increment();
    if (!state.haptics) return;
    const h =
      result === 'target'
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    h.catch(() => {});
  };

  const saveCustom = () => {
    const name = newName.trim();
    const target = Math.max(1, Math.min(100000, parseInt(newTarget, 10) || 100));
    if (!name) return;
    addCustom(name, target);
    setNewName('');
    setNewTarget('100');
    setAdding(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Zikir seçimi */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {all.map((d) => {
            const selected = d.id === active.id;
            return (
              <Pressable
                key={d.id}
                onPress={() => select(d.id)}
                onLongPress={() => d.custom && removeCustom(d.id)}
                style={[styles.chip, selected && styles.chipActive]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{read(d)}</Text>
              </Pressable>
            );
          })}
          <Pressable onPress={() => setAdding((v) => !v)} style={styles.chip} accessibilityLabel={t.dhikr.addLabel}>
            <Ionicons name="add" size={18} color={colors.gold} />
          </Pressable>
        </ScrollView>

        {adding && (
          <View style={styles.addCard}>
            <TextInput
              value={newName}
              onChangeText={setNewName}
              placeholder={t.dhikr.namePh}
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            <View style={{ flexDirection: 'row', gap: space(2) }}>
              <TextInput
                value={newTarget}
                onChangeText={setNewTarget}
                keyboardType="number-pad"
                placeholder={t.dhikr.targetPh}
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <Pressable style={styles.saveBtn} onPress={saveCustom}>
                <Text style={styles.saveText}>{t.dhikr.add}</Text>
              </Pressable>
            </View>
            <Text style={styles.hint}>{t.dhikr.longPressHint}</Text>
          </View>
        )}

        {/* Zikir metni */}
        <View style={styles.textBlock}>
          {!!active.arabic && <Text style={styles.arabic}>{active.arabic}</Text>}
          <Text style={styles.reading}>{read(active)}</Text>
          <Text style={styles.meaning}>{meaning(active)}</Text>
        </View>

        {/* Sayaç: dokunarak say */}
        <Pressable
          onPress={tap}
          style={({ pressed }) => [styles.counter, pressed && styles.counterPressed]}
          accessibilityRole="button"
          accessibilityLabel={t.dhikr.countA11y(shown, active.target)}
        >
          <Text style={styles.count}>{shown}</Text>
          <Text style={styles.target}>/ {active.target}</Text>
          {rounds > 0 && <Text style={styles.rounds}>{t.dhikr.roundsDone(rounds)}</Text>}
        </Pressable>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.actionBtn} onPress={undo} accessibilityLabel={t.dhikr.undo}>
            <Ionicons name="arrow-undo" size={20} color={colors.text} />
            <Text style={styles.actionText}>{t.dhikr.undo}</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={reset} accessibilityLabel={t.dhikr.reset}>
            <Ionicons name="refresh" size={20} color={colors.text} />
            <Text style={styles.actionText}>{t.dhikr.reset}</Text>
          </Pressable>
        </View>

        {/* Seçenekler */}
        <View style={styles.optionCard}>
          <View style={styles.optionRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>{t.dhikr.tesbihat}</Text>
              <Text style={styles.optionNote}>{t.dhikr.tesbihatNote}</Text>
            </View>
            <Switch
              value={state.tesbihat}
              onValueChange={(v) => setOption({ tesbihat: v })}
              trackColor={{ true: colors.gold, false: colors.border }} thumbColor={colors.text}
            />
          </View>
          {state.tesbihat && (
            <View style={styles.steps}>
              {TESBIHAT.map((id, i) => {
                const d = all.find((x) => x.id === id)!;
                const done = (state.counts[id] ?? 0) >= d.target;
                return (
                  <Text key={id} style={[styles.step, id === active.id && styles.stepActive, done && styles.stepDone]}>
                    {i + 1}. {read(d)} {done ? '✓' : ''}
                  </Text>
                );
              })}
            </View>
          )}
          <View style={styles.optionRow}>
            <Text style={[styles.optionTitle, { flex: 1 }]}>{t.dhikr.haptics}</Text>
            <Switch
              value={state.haptics}
              onValueChange={(v) => setOption({ haptics: v })}
              trackColor={{ true: colors.gold, false: colors.border }} thumbColor={colors.text}
            />
          </View>
        </View>

        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{state.today.date === todayStr() ? state.today.count : 0}</Text>
            <Text style={styles.statLabel}>{t.dhikr.today}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{state.allTime}</Text>
            <Text style={styles.statLabel}>{t.dhikr.total}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space(5), gap: space(4), maxWidth: 560, width: '100%', alignSelf: 'center' },
  chips: { gap: space(2), paddingVertical: space(1) },
  chip: {
    paddingHorizontal: space(4),
    paddingVertical: space(2),
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.text, fontSize: 14 },
  chipTextActive: { color: colors.bg, fontWeight: '700' },
  addCard: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space(3), gap: space(2) },
  input: {
    backgroundColor: colors.bg,
    color: colors.text,
    borderRadius: radius.sm,
    paddingHorizontal: space(3),
    paddingVertical: space(3),
    fontSize: 16,
  },
  saveBtn: { backgroundColor: colors.gold, borderRadius: radius.sm, paddingHorizontal: space(5), justifyContent: 'center' },
  saveText: { color: colors.bg, fontWeight: '700' },
  hint: { color: colors.textMuted, fontSize: 12 },
  textBlock: { alignItems: 'center', gap: space(1), minHeight: 110, justifyContent: 'center' },
  arabic: { color: colors.text, fontSize: 32, textAlign: 'center' },
  reading: { color: colors.gold, fontSize: 20, fontWeight: '600', textAlign: 'center' },
  meaning: { color: colors.textMuted, fontSize: 14, textAlign: 'center' },
  counter: {
    alignSelf: 'center',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 3,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterPressed: { transform: [{ scale: 0.96 }], backgroundColor: colors.surface },
  count: { color: colors.text, fontSize: 72, fontWeight: '700', fontVariant: ['tabular-nums'] },
  target: { color: colors.textMuted, fontSize: 18 },
  rounds: { color: colors.gold, fontSize: 13, marginTop: space(1) },
  progressTrack: { height: 6, backgroundColor: colors.surface, borderRadius: 3, overflow: 'hidden', marginHorizontal: space(8) },
  progressFill: { height: 6, backgroundColor: colors.gold },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: space(4) },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    paddingVertical: space(3),
    paddingHorizontal: space(5),
    backgroundColor: colors.surface,
    borderRadius: radius.full,
  },
  actionText: { color: colors.text, fontSize: 15 },
  optionCard: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), gap: space(3) },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  optionTitle: { color: colors.text, fontSize: 16 },
  optionNote: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  steps: { gap: 4, paddingLeft: space(1) },
  step: { color: colors.textMuted, fontSize: 14 },
  stepActive: { color: colors.gold, fontWeight: '700' },
  stepDone: { color: colors.halal },
  stats: { flexDirection: 'row', gap: space(3) },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), alignItems: 'center' },
  statValue: { color: colors.text, fontSize: 24, fontWeight: '700' },
  statLabel: { color: colors.textMuted, fontSize: 13 },
});
