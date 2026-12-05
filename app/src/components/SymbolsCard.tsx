// Paketteki semboller (helal logosu, koşer, vegan): kullanıcılar bildirir, herkes görür.
// Sadece bilgi amaçlıdır; helal sonucunu değiştirmez, kararı kullanıcı verir.
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fetchSymbols, saveSymbols, SymbolInfo, SymbolKey } from '@/lib/community';
import { useT } from '@/lib/i18n';
import { colors, radius, space } from '@/lib/theme';

const KEYS: SymbolKey[] = ['halal', 'kosher', 'vegan'];
const ICON: Record<SymbolKey, keyof typeof Ionicons.glyphMap> = { halal: 'ribbon-outline', kosher: 'star-outline', vegan: 'leaf-outline' };

type Props = { code: string; labels?: string[]; hasDoubt: boolean };

export function SymbolsCard({ code, labels = [], hasDoubt }: Props) {
  const { t } = useT();
  const s = t.halal.symbols;
  const [info, setInfo] = useState<SymbolInfo | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchSymbols(code).then((i) => !cancelled && setInfo(i));
    return () => {
      cancelled = true;
    };
  }, [code]);

  // Open Food Facts etiketlerinde geçen semboller de gösterilir.
  const fromLabels = new Set<SymbolKey>(
    KEYS.filter((k) => labels.some((l) => l.toLowerCase().includes(k === 'halal' ? 'halal' : k === 'kosher' ? 'kosher' : 'vegan'))),
  );
  const mine = new Set(info?.mine ?? []);
  const present = KEYS.filter((k) => fromLabels.has(k) || (info?.counts[k] ?? 0) > 0);

  const toggle = async (k: SymbolKey) => {
    if (saving) return;
    const next = new Set(mine);
    if (next.has(k)) next.delete(k);
    else next.add(k);
    setSaving(true);
    setInfo((i) => ({
      counts: { ...(i?.counts ?? {}), [k]: Math.max(0, (i?.counts[k] ?? 0) + (next.has(k) ? 1 : -1)) },
      mine: [...next],
    }));
    const saved = await saveSymbols(code, [...next]);
    if (saved) setInfo(saved);
    setSaving(false);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{s.title}</Text>
      <Text style={styles.muted}>{s.ask}</Text>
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

      {present.map((k) => (
        <View key={k} style={styles.note}>
          <Ionicons name={ICON[k]} size={20} color={colors.gold} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.noteTitle}>
              {s.names[k]} · {fromLabels.has(k) && !info?.counts[k] ? s.fromDb : s.reported(info?.counts[k] ?? 0)}
            </Text>
            <Text style={styles.muted}>{s.notes[k]}</Text>
            {hasDoubt && k !== 'halal' && <Text style={styles.warn}>{s.doubtNote}</Text>}
          </View>
        </View>
      ))}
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
  chipOn: { backgroundColor: colors.gold },
  chipText: { color: colors.gold, fontWeight: '700', fontSize: 14 },
  note: { flexDirection: 'row', gap: space(3), backgroundColor: colors.goldSoft, borderRadius: radius.sm, padding: space(3) },
  noteTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
});
