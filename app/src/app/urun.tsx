// Ürün sonucu: barkodla (Open Food Facts) veya yazılan içindekiler metniyle helal analizi.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { VERDICT_COLOR, VERDICT_ICON } from '@/components/verdict';
import { analyze, Analysis, Finding } from '@/lib/halalEngine';
import { useT } from '@/lib/i18n';
import { fetchProduct, NotFoundError, Product } from '@/lib/openFoodFacts';
import { addScan } from '@/lib/scanHistory';
import { colors, radius, space } from '@/lib/theme';

type State =
  | { kind: 'loading' }
  | { kind: 'notFound' }
  | { kind: 'error' }
  | { kind: 'ready'; product?: Product; analysis: Analysis; text: string };

function FindingRow({ f }: { f: Finding }) {
  const { t, lang } = useT();
  return (
    <View style={styles.findingRow}>
      <Ionicons name={VERDICT_ICON[f.status]} size={22} color={VERDICT_COLOR[f.status]} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.findingText}>{f.reason[lang]}</Text>
        <Text style={styles.muted}>{t.halal.found(f.match)}</Text>
      </View>
    </View>
  );
}

export default function ProductScreen() {
  const { t, lang } = useT();
  const params = useLocalSearchParams<{ code?: string; text?: string }>();
  const code = typeof params.code === 'string' ? params.code : undefined;
  const manualText = typeof params.text === 'string' ? params.text : undefined;
  const [state, setState] = useState<State>({ kind: 'loading' });

  const manual = useMemo(
    () => (manualText ? analyze({ ingredientsText: manualText }) : null),
    [manualText],
  );

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    fetchProduct(code, lang)
      .then((product) => {
        if (cancelled) return;
        const analysis = analyze(product);
        setState({ kind: 'ready', product, analysis, text: product.ingredientsText });
        addScan({ code, name: product.name, brand: product.brand, verdict: analysis.verdict, at: Date.now() });
      })
      .catch((e) => {
        if (!cancelled) setState({ kind: e instanceof NotFoundError ? 'notFound' : 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [code, lang, attempt]);

  const retry = () => {
    setState({ kind: 'loading' });
    setAttempt((n) => n + 1);
  };

  const current: State = manual ? { kind: 'ready', analysis: manual, text: manualText ?? '' } : state;

  return (
    <>
      <Stack.Screen options={{ title: t.halal.resultTitle }} />
      <ScrollView style={styles.safe} contentContainerStyle={styles.container}>
        {current.kind === 'loading' && (
          <View style={styles.center}>
            <ActivityIndicator color={colors.gold} size="large" />
            <Text style={styles.muted}>{t.halal.loading}</Text>
          </View>
        )}

        {(current.kind === 'notFound' || current.kind === 'error') && (
          <View style={[styles.card, { alignItems: 'center', gap: space(3) }]}>
            <Ionicons name={current.kind === 'error' ? 'cloud-offline-outline' : 'search-outline'} size={40} color={colors.textMuted} />
            <Text style={styles.title}>{current.kind === 'error' ? t.halal.networkError : t.halal.notFound}</Text>
            {current.kind === 'notFound' && <Text style={[styles.muted, { textAlign: 'center' }]}>{t.halal.notFoundHint}</Text>}
            <Text style={styles.muted}>{code}</Text>
            <Pressable
              style={styles.primaryBtn}
              onPress={() => (current.kind === 'error' ? retry() : router.back())}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>{current.kind === 'error' ? t.halal.retry : t.halal.writeIngredients}</Text>
            </Pressable>
          </View>
        )}

        {current.kind === 'ready' && (
          <>
            {current.product && (
              <View style={styles.productRow}>
                {current.product.image ? (
                  <Image source={{ uri: current.product.image }} style={styles.image} resizeMode="contain" />
                ) : (
                  <View style={[styles.image, styles.center]}>
                    <Ionicons name="cube-outline" size={28} color={colors.textMuted} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.title} numberOfLines={3}>
                    {current.product.name || current.product.code}
                  </Text>
                  {!!current.product.brand && <Text style={styles.muted}>{current.product.brand}</Text>}
                  <Text style={styles.muted}>{current.product.code}</Text>
                </View>
              </View>
            )}

            <View style={[styles.verdict, { borderColor: VERDICT_COLOR[current.analysis.verdict] }]}>
              <Ionicons name={VERDICT_ICON[current.analysis.verdict]} size={64} color={VERDICT_COLOR[current.analysis.verdict]} />
              <Text style={[styles.verdictText, { color: VERDICT_COLOR[current.analysis.verdict] }]}>
                {t.halal.verdict[current.analysis.verdict]}
              </Text>
              <Text style={styles.verdictNote}>
                {current.analysis.certified && current.analysis.verdict === 'helal'
                  ? t.halal.certifiedNote
                  : t.halal.verdictNote[current.analysis.verdict]}
              </Text>
              <View style={styles.tags}>
                {current.analysis.certified && <Text style={styles.tag}>✓ {t.halal.certified}</Text>}
                {current.analysis.vegan ? (
                  <Text style={styles.tag}>🌱 {t.halal.vegan}</Text>
                ) : (
                  current.analysis.vegetarian && <Text style={styles.tag}>🌱 {t.halal.vegetarian}</Text>
                )}
              </View>
            </View>

            {current.analysis.findings.length > 0 && (
              <View style={{ gap: space(2) }}>
                <Text style={styles.sectionTitle}>{t.halal.reasons}</Text>
                <View style={styles.card}>
                  {current.analysis.findings.map((f) => (
                    <FindingRow key={f.id} f={f} />
                  ))}
                </View>
              </View>
            )}

            {current.analysis.cleared.length > 0 && (
              <View style={{ gap: space(2) }}>
                <Text style={styles.sectionTitle}>{t.halal.cleared}</Text>
                <View style={[styles.card, { opacity: 0.7 }]}>
                  {current.analysis.cleared.map((f) => (
                    <FindingRow key={f.id} f={f} />
                  ))}
                </View>
              </View>
            )}

            {!!current.text && (
              <View style={{ gap: space(2) }}>
                <Text style={styles.sectionTitle}>{current.product ? t.halal.ingredients : t.halal.manualTitle}</Text>
                <View style={styles.card}>
                  <Text style={styles.ingredients}>{current.text}</Text>
                </View>
              </View>
            )}

            <Text style={styles.footer}>
              {current.product ? `${t.halal.sourceOff}\n` : ''}
              {t.halal.autoNote}
              {'\n'}
              {t.halal.disclaimer}
            </Text>
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space(5), gap: space(4), paddingBottom: space(10), maxWidth: 560, width: '100%', alignSelf: 'center' },
  center: { alignItems: 'center', justifyContent: 'center', gap: space(3), paddingVertical: space(10) },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), gap: space(3) },
  productRow: { flexDirection: 'row', gap: space(4), alignItems: 'center' },
  image: { width: 84, height: 84, borderRadius: radius.sm, backgroundColor: colors.text, paddingVertical: 0 },
  title: { color: colors.text, fontSize: 18, fontWeight: '700' },
  muted: { color: colors.textMuted, fontSize: 13 },
  verdict: {
    alignItems: 'center',
    gap: space(2),
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: space(6),
  },
  verdictText: { fontSize: 34, fontWeight: '900', letterSpacing: 1 },
  verdictNote: { color: colors.text, fontSize: 15, textAlign: 'center', lineHeight: 21 },
  tags: { flexDirection: 'row', gap: space(2), flexWrap: 'wrap', justifyContent: 'center' },
  tag: {
    color: colors.text,
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.full,
    paddingHorizontal: space(3),
    paddingVertical: space(1),
    fontSize: 13,
    overflow: 'hidden',
  },
  sectionTitle: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  findingRow: { flexDirection: 'row', gap: space(3), alignItems: 'flex-start' },
  findingText: { color: colors.text, fontSize: 15, lineHeight: 21 },
  ingredients: { color: colors.text, fontSize: 14, lineHeight: 21 },
  primaryBtn: { backgroundColor: colors.gold, borderRadius: radius.full, paddingVertical: space(3), paddingHorizontal: space(6) },
  primaryText: { color: colors.bg, fontWeight: '800', fontSize: 16 },
  footer: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
