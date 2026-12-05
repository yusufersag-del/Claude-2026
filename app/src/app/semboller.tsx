// Sembol rehberi: ambalajdaki bir sembolün ne anlama geldiğini ve helal açısından ne ifade ettiğini arar.
import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { normalize } from '@/lib/cities';
import { useT } from '@/lib/i18n';
import { GUIDE, GuideCategory, GuideLevel } from '@/lib/symbolGuide';
import { colors, radius, space } from '@/lib/theme';

const LEVEL_COLOR: Record<GuideLevel, string> = {
  good: colors.halal,
  info: colors.gold,
  caution: colors.doubtful,
  none: colors.textMuted,
};
const LEVEL_ICON: Record<GuideLevel, keyof typeof Ionicons.glyphMap> = {
  good: 'shield-checkmark',
  info: 'information-circle',
  caution: 'alert-circle',
  none: 'remove-circle-outline',
};

export default function SymbolGuideScreen() {
  const { t, lang } = useT();
  const g = t.halal.guide;
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<GuideCategory | 'all'>('all');

  const list = useMemo(() => {
    const q = normalize(query.trim());
    const inCat = GUIDE.filter((e) => cat === 'all' || e.cat === cat);
    if (!q) return inCat;
    // Sembolün kendi adındaki harfler/kelimeler ve takma adları: "U", "COR", "K" gibi kısa aramalar için.
    const tokens = (e: (typeof GUIDE)[number]) =>
      new Set([...normalize(e.name).split(/[^a-z0-9ⓤ]+/), ...(e.aliases ?? []).map(normalize)].filter(Boolean));
    const exact = inCat.filter((e) => tokens(e).has(q));
    if (q.length <= 2) return exact;
    const rest = inCat.filter((e) => {
      if (exact.includes(e)) return false;
      const hay = normalize([e.name, ...(e.aliases ?? []), e.look[lang], e.meaning[lang]].join(' '));
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
    return [...exact, ...rest];
  }, [query, cat, lang]);

  const cats: (GuideCategory | 'all')[] = ['all', 'halal', 'kosher', 'veg', 'other'];

  return (
    <FlatList
      style={styles.safe}
      contentContainerStyle={styles.content}
      data={list}
      keyExtractor={(e) => e.id}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      ListHeaderComponent={
        <View style={{ gap: space(3) }}>
          <Text style={styles.intro}>{g.intro}</Text>
          <View style={styles.search}>
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={g.searchPh}
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              autoCorrect={false}
              clearButtonMode="while-editing"
              returnKeyType="search"
              onSubmitEditing={Keyboard.dismiss}
            />
          </View>
          <View style={styles.chips}>
            {cats.map((c) => (
              <Pressable key={c} onPress={() => setCat(c)} style={[styles.chip, cat === c && styles.chipOn]} accessibilityRole="button">
                <Text style={[styles.chipText, cat === c && { color: colors.bg }]}>{g.cats[c]}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.legend}>
            {(['good', 'info', 'caution', 'none'] as GuideLevel[]).map((l) => (
              <View key={l} style={styles.legendItem}>
                <Ionicons name={LEVEL_ICON[l]} size={14} color={LEVEL_COLOR[l]} />
                <Text style={styles.legendText}>{g.levels[l]}</Text>
              </View>
            ))}
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={styles.empty}>{g.empty}</Text>}
      renderItem={({ item: e }) => (
        <View style={styles.card}>
          <View style={styles.head}>
            <Ionicons name={LEVEL_ICON[e.level]} size={22} color={LEVEL_COLOR[e.level]} />
            <Text style={styles.name}>{e.name}</Text>
            <Text style={styles.region}>{e.region}</Text>
          </View>
          <Text style={styles.label}>{g.look}</Text>
          <Text style={styles.text}>{e.look[lang]}</Text>
          <Text style={styles.label}>{g.meaning}</Text>
          <Text style={styles.text}>{e.meaning[lang]}</Text>
          <View style={[styles.halalBox, { borderLeftColor: LEVEL_COLOR[e.level] }]}>
            <Text style={[styles.label, { color: LEVEL_COLOR[e.level] }]}>{g.halal}</Text>
            <Text style={styles.text}>{e.halal[lang]}</Text>
          </View>
        </View>
      )}
      ListFooterComponent={<Text style={styles.footer}>{g.footer}</Text>}
    />
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space(4), gap: space(3), paddingBottom: space(12) },
  intro: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: space(3),
  },
  input: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: space(3) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2) },
  chip: { borderWidth: 1, borderColor: colors.gold, borderRadius: radius.full, paddingVertical: space(1.5), paddingHorizontal: space(3) },
  chipOn: { backgroundColor: colors.gold },
  chipText: { color: colors.gold, fontWeight: '700', fontSize: 13 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space(3) },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendText: { color: colors.textMuted, fontSize: 12 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), gap: 4 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space(2), marginBottom: space(1) },
  name: { flex: 1, color: colors.text, fontSize: 17, fontWeight: '800' },
  region: { fontSize: 14 },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginTop: space(1) },
  text: { color: colors.text, fontSize: 14, lineHeight: 20 },
  halalBox: { borderLeftWidth: 3, paddingLeft: space(3), marginTop: space(1) },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: space(6) },
  footer: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: space(2) },
});
