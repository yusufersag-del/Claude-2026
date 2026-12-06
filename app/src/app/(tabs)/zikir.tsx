// Zikirmatik ekranı
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { deleteDhikrPhoto, photoUri, pickDhikrPhoto } from '@/lib/dhikrPhoto';
import { Dhikr, TESBIHAT, todayStr, useDhikr } from '@/lib/dhikr';
import { useT } from '@/lib/i18n';
import { colors, radius, space } from '@/lib/theme';

export default function DhikrScreen() {
  const { state, all, active, count, increment, undo, reset, select, addCustom, removeCustom, setOption } = useDhikr();
  const { t, lang } = useT();
  const read = (d: Dhikr) => (lang !== 'tr' && d.readingDe) || d.reading;
  const meaning = (d: Dhikr) => (d.custom ? t.dhikr.customMeaning : (lang === 'de' && d.meaningDe) || (lang === 'en' && d.meaningEn) || d.meaning);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('100');
  const [newPhoto, setNewPhoto] = useState<string | null>(null);
  const [viewer, setViewer] = useState(false);
  const [focus, setFocus] = useState(false);
  const { width: winW, height: winH } = useWindowDimensions();

  const choosePhoto = async (source: 'camera' | 'library', openForm = false) => {
    try {
      const name = await pickDhikrPhoto(source);
      if (!name) return;
      deleteDhikrPhoto(newPhoto ?? undefined);
      setNewPhoto(name);
      if (openForm) setAdding(true);
    } catch {
      Alert.alert(t.dhikr.photoPermission);
    }
  };

  // "Fotoğraftan zikir": önce kaynak sorulur, fotoğraf seçilince ekleme kartı açılır.
  const startPhotoDhikr = () =>
    Alert.alert(t.dhikr.photoDhikr, t.dhikr.photoNote, [
      { text: t.dhikr.photoCamera, onPress: () => choosePhoto('camera', true) },
      { text: t.dhikr.photoLibrary, onPress: () => choosePhoto('library', true) },
      { text: t.dhikr.cancel, style: 'cancel' },
    ]);

  const toggleAdding = () => {
    if (adding && newPhoto) {
      deleteDhikrPhoto(newPhoto);
      setNewPhoto(null);
    }
    setAdding((v) => !v);
  };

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
    const name = newName.trim() || (newPhoto ? t.dhikr.photoDefault : '');
    const target = Math.max(1, Math.min(100000, parseInt(newTarget, 10) || 100));
    if (!name) return;
    addCustom(name, target, newPhoto ?? undefined);
    setNewPhoto(null);
    setNewName('');
    setNewTarget('100');
    setAdding(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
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
        </ScrollView>

        {/* Ekleme seçenekleri: her zaman görünür */}
        <View style={styles.quickRow}>
          <Pressable
            style={[styles.quickBtn, adding && !newPhoto && styles.quickBtnActive]}
            onPress={toggleAdding}
            accessibilityRole="button"
          >
            <Ionicons name={adding ? 'close' : 'add-circle-outline'} size={20} color={colors.gold} />
            <Text style={styles.quickText}>{t.dhikr.newDhikr}</Text>
          </Pressable>
          <Pressable style={styles.quickBtn} onPress={startPhotoDhikr} accessibilityRole="button">
            <Ionicons name="camera-outline" size={20} color={colors.gold} />
            <Text style={styles.quickText}>{t.dhikr.photoDhikr}</Text>
          </Pressable>
        </View>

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
            {newPhoto ? (
              <View style={styles.photoRow}>
                <Image source={{ uri: photoUri(newPhoto) }} style={styles.thumb} />
                <Pressable
                  style={styles.photoBtn}
                  onPress={() => {
                    deleteDhikrPhoto(newPhoto);
                    setNewPhoto(null);
                  }}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.text} />
                  <Text style={styles.photoBtnText}>{t.dhikr.photoRemove}</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <Text style={styles.hint}>{t.dhikr.photoAdd}</Text>
                <View style={styles.photoRow}>
                  <Pressable style={styles.photoBtn} onPress={() => choosePhoto('camera')}>
                    <Ionicons name="camera-outline" size={18} color={colors.gold} />
                    <Text style={styles.photoBtnText}>{t.dhikr.photoCamera}</Text>
                  </Pressable>
                  <Pressable style={styles.photoBtn} onPress={() => choosePhoto('library')}>
                    <Ionicons name="images-outline" size={18} color={colors.gold} />
                    <Text style={styles.photoBtnText}>{t.dhikr.photoLibrary}</Text>
                  </Pressable>
                </View>
              </>
            )}
            <Text style={styles.hint}>
              {t.dhikr.photoNote} {t.dhikr.longPressHint}
            </Text>
          </View>
        )}

        {/* Zikir metni */}
        <View style={styles.textBlock}>
          {!!active.photo && (
            <Pressable onPress={() => setViewer(true)} style={{ alignSelf: 'stretch' }} accessibilityRole="imagebutton">
              <Image source={{ uri: photoUri(active.photo) }} style={styles.photo} resizeMode="contain" />
              <Text style={[styles.hint, { textAlign: 'center' }]}>{t.dhikr.photoOpen}</Text>
            </Pressable>
          )}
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

        <Text style={styles.statsLine}>
          {t.dhikr.today}: <Text style={styles.statsNum}>{state.today.date === todayStr() ? state.today.count : 0}</Text>
          {'   ·   '}
          {t.dhikr.total}: <Text style={styles.statsNum}>{state.allTime}</Text>
        </Text>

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

        {/* Tek el modu: tüm ekran sayaç olur, başparmakla her yere basılabilir */}
        <Pressable style={styles.focusBtn} onPress={() => setFocus(true)} accessibilityRole="button">
          <Ionicons name="hand-left-outline" size={22} color={colors.bg} />
          <View style={{ flexShrink: 1 }}>
            <Text style={styles.focusBtnText}>{t.dhikr.focus}</Text>
            <Text style={styles.focusBtnNote}>{t.dhikr.focusNote}</Text>
          </View>
        </Pressable>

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
      </ScrollView>

      {/* Tek el modu */}
      <Modal visible={focus} animationType="fade" onRequestClose={() => setFocus(false)}>
        <Pressable
          onPress={tap}
          style={({ pressed }) => [styles.focusScreen, pressed && { backgroundColor: colors.surface }]}
          accessibilityRole="button"
          accessibilityLabel={t.dhikr.countA11y(shown, active.target)}
        >
          <SafeAreaView style={styles.focusInner}>
            <View style={{ alignItems: 'center', gap: space(1) }}>
              {!!active.arabic && <Text style={styles.arabic}>{active.arabic}</Text>}
              <Text style={styles.reading}>{read(active)}</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.focusCount}>{shown}</Text>
              <Text style={styles.target}>/ {active.target}</Text>
              {rounds > 0 && <Text style={styles.rounds}>{t.dhikr.roundsDone(rounds)}</Text>}
              <View style={[styles.progressTrack, { alignSelf: 'stretch', marginTop: space(4) }]}>
                <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
              </View>
            </View>
            <View style={{ gap: space(3), alignItems: 'center' }}>
              <Text style={styles.hint}>{t.dhikr.focusHint}</Text>
              <View style={styles.focusActions}>
                <Pressable style={styles.actionBtn} onPress={undo} accessibilityLabel={t.dhikr.undo} hitSlop={8}>
                  <Ionicons name="arrow-undo" size={20} color={colors.text} />
                  <Text style={styles.actionText}>{t.dhikr.undo}</Text>
                </Pressable>
                <Pressable style={styles.actionBtn} onPress={() => setFocus(false)} accessibilityLabel={t.dhikr.close} hitSlop={8}>
                  <Ionicons name="close" size={20} color={colors.text} />
                  <Text style={styles.actionText}>{t.dhikr.close}</Text>
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
        </Pressable>
      </Modal>

      {/* Fotoğrafı tam ekran oku ve aynı anda say */}
      <Modal visible={viewer && !!active.photo} animationType="fade" onRequestClose={() => setViewer(false)}>
        <SafeAreaView style={styles.viewer}>
          <View style={styles.viewerHeader}>
            <Pressable style={styles.viewerClose} onPress={() => setViewer(false)} accessibilityLabel={t.dhikr.close}>
              <Ionicons name="close" size={28} color={colors.text} />
            </Pressable>
          </View>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', flexGrow: 1 }}
            maximumZoomScale={4}
            minimumZoomScale={1}
            centerContent
          >
            {!!active.photo && (
              <Image source={{ uri: photoUri(active.photo) }} style={{ width: winW, height: winH - 320 }} resizeMode="contain" />
            )}
          </ScrollView>
          <Pressable
            onPress={tap}
            style={({ pressed }) => [styles.viewerCounter, pressed && styles.counterPressed]}
            accessibilityRole="button"
            accessibilityLabel={t.dhikr.countA11y(shown, active.target)}
          >
            <Text style={styles.viewerCount}>{shown}</Text>
            <Text style={styles.target}>/ {active.target}</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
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
  quickRow: { flexDirection: 'row', gap: space(2) },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(2),
    paddingVertical: space(3),
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
  quickBtnActive: { backgroundColor: colors.goldSoft },
  quickText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  photoRow: { flexDirection: 'row', gap: space(2), alignItems: 'center', flexWrap: 'wrap' },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    paddingVertical: space(2),
    paddingHorizontal: space(3),
    borderRadius: radius.full,
    backgroundColor: colors.bg,
  },
  photoBtnText: { color: colors.text, fontSize: 14 },
  thumb: { width: 64, height: 64, borderRadius: radius.sm, backgroundColor: colors.bg },
  photo: { width: '100%', height: 220, borderRadius: radius.md, backgroundColor: colors.surface },
  viewer: { flex: 1, backgroundColor: '#000' },
  viewerHeader: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space(4), paddingVertical: space(2) },
  viewerClose: { padding: space(2), backgroundColor: colors.surface, borderRadius: radius.full },
  viewerCounter: {
    alignSelf: 'center',
    width: 150,
    height: 150,
    borderRadius: 75,
    marginVertical: space(4),
    backgroundColor: colors.surfaceHigh,
    borderWidth: 3,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerCount: { color: colors.text, fontSize: 48, fontWeight: '700', fontVariant: ['tabular-nums'] },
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
  focusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(3),
    backgroundColor: colors.gold,
    borderRadius: radius.lg,
    paddingVertical: space(3),
    paddingHorizontal: space(4),
  },
  focusBtnText: { color: colors.bg, fontSize: 16, fontWeight: '800' },
  focusBtnNote: { color: colors.bg, fontSize: 12, opacity: 0.85 },
  focusScreen: { flex: 1, backgroundColor: colors.bg },
  focusInner: { flex: 1, justifyContent: 'space-between', padding: space(6) },
  focusCount: { color: colors.text, fontSize: 120, fontWeight: '800', lineHeight: 130 },
  focusActions: { flexDirection: 'row', gap: space(3) },
  statsLine: { color: colors.textMuted, fontSize: 14, textAlign: 'center' },
  statsNum: { color: colors.text, fontWeight: '700' },
});
