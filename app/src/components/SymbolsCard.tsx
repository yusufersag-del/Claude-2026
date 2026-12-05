// Paketteki semboller (helal logosu, koşer, vegan): kullanıcılar bildirir, herkes görür.
// Sadece bilgi amaçlıdır; helal sonucunu değiştirmez, kararı kullanıcı verir.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { CertKey, fetchSymbols, saveSymbols, SymbolInfo, SymbolKey } from '@/lib/community';
import { useT } from '@/lib/i18n';
import { detectSymbols, OcrError } from '@/lib/ocr';
import { colors, radius, space } from '@/lib/theme';

const KEYS: SymbolKey[] = ['halal', 'kosher', 'kosher_dairy', 'vegan', 'vegetarian', 'no_alcohol', 'no_gelatin', 'no_pork'];
const ICON: Record<SymbolKey, keyof typeof Ionicons.glyphMap> = {
  halal: 'ribbon-outline',
  kosher: 'star-outline',
  kosher_dairy: 'water-outline',
  vegan: 'leaf-outline',
  vegetarian: 'nutrition-outline',
  no_alcohol: 'wine-outline',
  no_gelatin: 'cube-outline',
  no_pork: 'ban-outline',
};
// Helal sertifika kurumları (ülke kısaltmasıyla). Kullanıcı paketteki logoya göre seçer.
const CERTIFIERS: [string, string][] = [
  ['halal_control', 'Halal Control (DE)'],
  ['ehz', 'EHZ (DE)'],
  ['hqc', 'HQC (NL)'],
  ['halal_correct', 'Halal Correct (NL)'],
  ['hmc', 'HMC (UK)'],
  ['hfa', 'HFA (UK)'],
  ['gimdes', 'GİMDES (TR)'],
  ['tse', 'TSE Helal (TR)'],
  ['hma', 'HMA (CA)'],
  ['isna', 'ISNA (CA/US)'],
  ['ifanca', 'IFANCA (US)'],
  ['hfsaa', 'HFSAA (US)'],
  ['jakim', 'JAKIM (MY)'],
  ['mui', 'MUI / BPJPH (ID)'],
];

// Open Food Facts etiketlerinde bu sembollere karşılık gelen ifadeler.
const LABEL_HINTS: Record<SymbolKey, string[]> = {
  halal: ['halal'],
  kosher: ['kosher', 'koscher'],
  kosher_dairy: [],
  vegan: ['vegan'],
  vegetarian: ['vegetarian', 'vegetarisch'],
  no_alcohol: ['alcohol-free', 'no-alcohol', 'without-alcohol', 'alkoholfrei', 'sans-alcool'],
  no_gelatin: ['no-gelatin', 'gelatin-free', 'without-gelatin', 'ohne-gelatine', 'gelatinefrei'],
  no_pork: ['no-pork', 'pork-free', 'without-pork', 'ohne-schwein', 'schweinefleischfrei'],
};

type Props = { code: string; labels?: string[]; hasDoubt: boolean; onChange?: (info: SymbolInfo | null) => void };

export function SymbolsCard({ code, labels = [], hasDoubt, onChange }: Props) {
  const { t } = useT();
  const s = t.halal.symbols;
  const [info, setInfo] = useState<SymbolInfo | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    onChange?.(info);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info]);

  useEffect(() => {
    let cancelled = false;
    fetchSymbols(code).then((i) => !cancelled && setInfo(i));
    return () => {
      cancelled = true;
    };
  }, [code]);

  // Open Food Facts etiketlerinde geçen semboller de gösterilir.
  const fromLabels = new Set<SymbolKey>(KEYS.filter((k) => labels.some((l) => LABEL_HINTS[k].some((h) => l.toLowerCase().includes(h)))));
  const mine = new Set<SymbolKey | CertKey>(info?.mine ?? []);
  const present = KEYS.filter((k) => fromLabels.has(k) || (info?.counts[k] ?? 0) > 0);
  const certName = (id: string) => (id === 'other' ? s.otherCert : (CERTIFIERS.find(([c]) => c === id)?.[1] ?? id));
  const reportedCerts = Object.entries(info?.counts ?? {})
    .filter(([k, n]) => k.startsWith('cert:') && (n ?? 0) > 0)
    .sort((x, y) => (y[1] ?? 0) - (x[1] ?? 0))
    .map(([k, n]) => `${certName(k.slice(5))} (${n})`);

  const save = async (next: Set<SymbolKey | CertKey>) => {
    setSaving(true);
    // Hemen göster, sonra sunucunun sayılarıyla güncelle.
    const counts = { ...(info?.counts ?? {}) };
    for (const k of new Set([...mine, ...next])) {
      const d = (next.has(k) ? 1 : 0) - (mine.has(k) ? 1 : 0);
      if (d) counts[k] = Math.max(0, (counts[k] ?? 0) + d);
    }
    setInfo({ counts, mine: [...next] });
    const saved = await saveSymbols(code, [...next]);
    if (saved) setInfo(saved);
    setSaving(false);
  };

  const [detecting, setDetecting] = useState(false);
  const runDetect = async (source: 'camera' | 'library') => {
    setDetecting(true);
    let found: string[] | null;
    try {
      found = await detectSymbols(source);
    } catch (e) {
      const key = (typeof e === 'string' ? e : 'failed') as OcrError;
      Alert.alert(s.detect, t.halal.ocrErrors[key] ?? t.halal.ocrErrors.failed);
      setDetecting(false);
      return;
    }
    setDetecting(false);
    if (!found) return;
    // Kartta seçilebilen semboller önerilir; koşer "M/P/tek K" sadece bilgi olarak söylenir.
    const markable = new Set<SymbolKey | CertKey>();
    const infoOnly: string[] = [];
    for (const f of found) {
      if ((KEYS as string[]).includes(f)) markable.add(f as SymbolKey);
      else if (f.startsWith('cert:')) {
        markable.add('halal');
        markable.add(CERTIFIERS.some(([c]) => `cert:${c}` === f) ? (f as CertKey) : 'cert:other');
      } else if (f === 'kosher_meat' || f === 'kosher_passover' || f === 'kosher_plain_k') infoOnly.push(s.detectInfo[f]);
    }
    if (!markable.size && !infoOnly.length) {
      Alert.alert(s.detect, s.detectNone);
      return;
    }
    const names = [...markable].map((k) => (k.startsWith('cert:') ? certName(k.slice(5)) : s.names[k as SymbolKey]));
    const message = [names.length ? names.join(', ') : '', ...infoOnly].filter(Boolean).join('\n\n');
    if (!markable.size) {
      Alert.alert(s.detectFound, message);
      return;
    }
    Alert.alert(s.detectFound, `${message}\n\n${s.detectAsk}`, [
      { text: s.detectNo, style: 'cancel' },
      { text: s.detectYes, onPress: () => save(new Set([...mine, ...markable])) },
    ]);
  };
  const startDetect = () =>
    Alert.alert(s.detect, s.detectHint, [
      { text: t.dhikr.photoCamera, onPress: () => runDetect('camera') },
      { text: t.dhikr.photoLibrary, onPress: () => runDetect('library') },
      { text: t.dhikr.cancel, style: 'cancel' },
    ]);

  const toggle = (k: SymbolKey | CertKey) => {
    if (saving) return;
    const next = new Set(mine);
    if (next.has(k)) {
      next.delete(k);
      // Helal logosu kaldırılınca kurum seçimleri de kalkar.
      if (k === 'halal') for (const m of mine) if (m.startsWith('cert:')) next.delete(m);
    } else {
      next.add(k);
      if (k.startsWith('cert:')) next.add('halal');
    }
    save(next);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{s.title}</Text>
      <Text style={styles.muted}>{s.ask}</Text>
      <Pressable style={[styles.detectBtn, detecting && { opacity: 0.6 }]} onPress={startDetect} disabled={detecting} accessibilityRole="button">
        {detecting ? <ActivityIndicator color={colors.bg} /> : <Ionicons name="camera" size={18} color={colors.bg} />}
        <Text style={styles.detectText}>{detecting ? s.detecting : s.detect}</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/semboller')} style={styles.guideLink} accessibilityRole="link">
        <Ionicons name="book-outline" size={16} color={colors.gold} />
        <Text style={styles.guideText}>{t.halal.guide.link}</Text>
      </Pressable>
      <View style={styles.chips}>
        {KEYS.map((k) => {
          const on = mine.has(k);
          return (
            <Pressable
              key={k}
              onPress={() => toggle(k)}
              style={[styles.chip, on && styles.chipOn]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
            >
              <Ionicons name={on ? 'checkmark-circle' : ICON[k]} size={18} color={on ? colors.bg : colors.gold} />
              <Text style={[styles.chipText, on && { color: colors.bg }]}>{s.names[k]}</Text>
            </Pressable>
          );
        })}
      </View>

      {mine.has('halal') && (
        <View style={{ gap: space(2) }}>
          <Text style={styles.muted}>{s.certAsk}</Text>
          <View style={styles.chips}>
            {[...CERTIFIERS, ['other', s.otherCert] as [string, string]].map(([id, name]) => {
              const key: CertKey = `cert:${id}`;
              const on = mine.has(key);
              return (
                <Pressable
                  key={id}
                  onPress={() => toggle(key)}
                  style={[styles.certChip, on && styles.chipOn]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                >
                  <Text style={[styles.certText, on && { color: colors.bg }]}>{name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {present.map((k) => (
        <View key={k} style={styles.note}>
          <Ionicons name={ICON[k]} size={20} color={colors.gold} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.noteTitle}>
              {s.names[k]} · {fromLabels.has(k) && !info?.counts[k] ? s.fromDb : s.reported(info?.counts[k] ?? 0)}
            </Text>
            {k === 'halal' && reportedCerts.length > 0 && (
              <Text style={styles.certLine}>
                {s.certReported}: {reportedCerts.join(', ')}
              </Text>
            )}
            <Text style={styles.muted}>{s.notes[k]}</Text>
          </View>
        </View>
      ))}
      {hasDoubt && present.length > 0 && <Text style={styles.warn}>{s.doubtNote}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), gap: space(3) },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  warn: { color: colors.doubtful, fontSize: 13, lineHeight: 18 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2) },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(1),
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: radius.full,
    paddingVertical: space(2),
    paddingHorizontal: space(3),
  },
  certChip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, paddingVertical: space(1.5), paddingHorizontal: space(3) },
  certText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  certLine: { color: colors.text, fontSize: 13, fontWeight: '600' },
  detectBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space(2), backgroundColor: colors.gold, borderRadius: radius.full, paddingVertical: space(2.5) },
  detectText: { color: colors.bg, fontWeight: '800', fontSize: 15 },
  guideLink: { flexDirection: 'row', alignItems: 'center', gap: space(1) },
  guideText: { color: colors.gold, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
  chipOn: { backgroundColor: colors.gold },
  chipText: { color: colors.gold, fontWeight: '700', fontSize: 14 },
  note: { flexDirection: 'row', gap: space(3), backgroundColor: colors.goldSoft, borderRadius: radius.sm, padding: space(3) },
  noteTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
});
