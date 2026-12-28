// Ürün sonucu: barkodla (Open Food Facts) veya yazılan içindekiler metniyle helal analizi.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SymbolsCard } from '@/components/SymbolsCard';
import { VERDICT_COLOR, VERDICT_ICON } from '@/components/verdict';
import { analyze, Analysis, Finding } from '@/lib/halalEngine';
import { useT } from '@/lib/i18n';
import { effectiveSymbols, fetchCommunity, shareCommunity, SymbolInfo } from '@/lib/community';
import { fetchProduct, NotFoundError, Product } from '@/lib/openFoodFacts';
import { OcrError, scanIngredients } from '@/lib/ocr';
import { addScan } from '@/lib/scanHistory';
import { useSettings } from '@/lib/settings';
import { colors, radius, space } from '@/lib/theme';

type State =
  | { kind: 'loading' }
  | { kind: 'notFound' }
  | { kind: 'error' }
  | { kind: 'ready'; product?: Product; analysis: Analysis; text: string; community?: number };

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

type EntryProps = {
  askName: boolean;
  canShare: boolean;
  onAnalyze: (text: string, name: string, share: boolean) => void;
  /** Barkod bulunamadığında açılınca fotoğraf çekmeyi hemen teklif et. */
  autoPrompt?: boolean;
  initialText?: string;
};

function IngredientEntry({ askName, canShare, onAnalyze, autoPrompt, initialText }: EntryProps) {
  const { t } = useT();
  const [text, setText] = useState(initialText ?? '');
  const [name, setName] = useState('');
  const [reading, setReading] = useState(false);
  const [read, setRead] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runScan = async (source: 'camera' | 'library') => {
    setReading(true);
    try {
      const found = await scanIngredients(source);
      setError(null);
      if (found) {
        // Okunan metin hemen analiz edilir; kullanıcı sonuç ekranından "Metni düzelt" ile geri dönebilir.
        setText(found);
        setRead(true);
        onAnalyze(found, name.trim(), canShare);
      }
    } catch (e) {
      const key = (typeof e === 'string' ? e : 'failed') as OcrError;
      setError(t.halal.ocrErrors[key] ?? t.halal.ocrErrors.failed);
    } finally {
      setReading(false);
    }
  };
  // Barkod bulunamadıysa fotoğraf çekmeyi kendiliğinden teklif et (bir kez).
  useEffect(() => {
    if (!autoPrompt) return;
    const id = setTimeout(
      () =>
        Alert.alert(t.halal.notFound, t.halal.autoAsk, [
          { text: t.halal.hub.takePhoto, onPress: () => runScan('camera') },
          { text: t.halal.hub.upload, onPress: () => runScan('library') },
          { text: t.halal.typeInstead, style: 'cancel' },
        ]),
      400,
    );
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPrompt]);

  return (
    <View style={[styles.card, { gap: space(3) }]}>
      <Text style={styles.title}>{t.halal.enterTitle}</Text>
      {reading ? (
        <View style={[styles.outlineBtn, { opacity: 0.8 }]}>
          <ActivityIndicator color={colors.gold} />
          <Text style={styles.outlineBtnText}>{t.halal.ocrReading}</Text>
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: space(2) }}>
          <Pressable style={[styles.outlineBtn, { flex: 1 }]} onPress={() => runScan('camera')} accessibilityRole="button">
            <Ionicons name="camera-outline" size={20} color={colors.gold} />
            <Text style={styles.outlineBtnText} numberOfLines={1} adjustsFontSizeToFit>
              {t.halal.hub.takePhoto}
            </Text>
          </Pressable>
          <Pressable style={[styles.outlineBtn, { flex: 1 }]} onPress={() => runScan('library')} accessibilityRole="button">
            <Ionicons name="cloud-upload-outline" size={20} color={colors.gold} />
            <Text style={styles.outlineBtnText} numberOfLines={1} adjustsFontSizeToFit>
              {t.halal.hub.upload}
            </Text>
          </Pressable>
        </View>
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}
      <Text style={styles.muted}>{read ? t.halal.ocrCheck : t.halal.ocrNote}</Text>
      {askName && (
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={t.halal.productNamePh}
          placeholderTextColor={colors.textMuted}
          style={styles.nameInput}
        />
      )}
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder={t.halal.pastePh}
        placeholderTextColor={colors.textMuted}
        style={styles.textArea}
        multiline
        textAlignVertical="top"
      />
      <Pressable
        style={[styles.primaryBtn, { alignSelf: 'stretch', alignItems: 'center' }, !text.trim() && { opacity: 0.5 }]}
        disabled={!text.trim()}
        onPress={() => onAnalyze(text.trim(), name.trim(), canShare)}
        accessibilityRole="button"
      >
        <Text style={styles.primaryText}>{t.halal.analyze}</Text>
      </Pressable>
    </View>
  );
}

export default function ProductScreen() {
  const { t, lang } = useT();
  const params = useLocalSearchParams<{ code?: string; text?: string }>();
  const code = typeof params.code === 'string' ? params.code : undefined;
  const manualText = typeof params.text === 'string' ? params.text : undefined;
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [symInfo, setSymInfo] = useState<SymbolInfo | null>(null);
  const { settings } = useSettings();
  const strictAlcohol = settings.strictAlcohol;

  const manual = useMemo(
    () => (manualText ? analyze({ ingredientsText: manualText }) : null),
    [manualText],
  );

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    (async () => {
      let product: Product | null = null;
      try {
        product = await fetchProduct(code, lang);
      } catch (e) {
        if (!(e instanceof NotFoundError)) {
          if (!cancelled) setState({ kind: 'error' });
          return;
        }
      }
      // Open Food Facts'te ürün veya içindekiler yoksa Halalyst kullanıcılarının veri bankasına bak.
      let community: number | undefined;
      if (!product?.ingredientsText) {
        const c = await fetchCommunity(code);
        if (c) {
          community = c.confirmations;
          product = {
            code,
            name: product?.name || c.name,
            brand: product?.brand || c.brand,
            image: product?.image,
            ingredientsText: c.ingredientsText,
            additives: product?.additives ?? [],
            labels: product?.labels ?? [],
          };
        }
      }
      if (cancelled) return;
      if (!product) return setState({ kind: 'notFound' });
      const analysis = analyze(product);
      setState({ kind: 'ready', product, analysis, text: product.ingredientsText, community });
      addScan({ code, name: product.name, brand: product.brand, verdict: analysis.verdict, certified: analysis.certified, at: Date.now() });
    })();
    return () => {
      cancelled = true;
    };
  }, [code, lang, attempt]);

  const retry = () => {
    setState({ kind: 'loading' });
    setAttempt((n) => n + 1);
  };

  // Veritabanında içindekiler yoksa kullanıcının yazdığı (veya kameradan taradığı) metin.
  const [typed, setTyped] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const editTyped = () => {
    setDraft(typed ?? '');
    setPendingShare(null);
    setTyped(null);
  };
  const [typedName, setTypedName] = useState('');
  const [shared, setShared] = useState(false);
  // Paylaşım kullanıcıya sorulur; onay verene kadar bekler.
  const [pendingShare, setPendingShare] = useState<{ name: string; brand: string; ingredientsText: string } | null>(null);
  const [sharing, setSharing] = useState(false);
  const confirmShare = () => {
    if (!code || !pendingShare) return;
    setSharing(true);
    shareCommunity(code, pendingShare).then((ok) => {
      setShared(ok);
      setSharing(false);
      setPendingShare(null);
    });
  };
  const [showAlcNote, setShowAlcNote] = useState(false);
  const fromOff = state.kind === 'ready' ? state.product : undefined;
  // Ürün hiç bulunamadıysa kullanıcının yazdığı adla gösterilir.
  const baseProduct: Product | undefined =
    fromOff ?? (code && typed ? { code, name: typedName, brand: '', ingredientsText: '', additives: [], labels: [] } : undefined);
  const typedResult = useMemo(
    () => (typed ? analyze({ ingredientsText: typed, labels: fromOff?.labels }) : null),
    [typed, fromOff],
  );
  const onTyped = (text: string, name: string, share: boolean) => {
    setTyped(text);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    setTypedName(name);
    if (code) {
      const productName = fromOff?.name || name;
      const brand = fromOff?.brand ?? '';
      const a = analyze({ ingredientsText: text, labels: fromOff?.labels });
      addScan({ code, name: productName, brand, verdict: a.verdict, certified: a.certified, at: Date.now() });
      setShared(false);
      setPendingShare(share ? { name: productName, brand, ingredientsText: text } : null);
    }
  };

  const base: State = manual
    ? { kind: 'ready', analysis: manual, text: manualText ?? '' }
    : typedResult
      ? { kind: 'ready', product: baseProduct, analysis: typedResult, text: typed ?? '' }
      : state;
  // Pakette olduğu onaylanan semboller (helal logosu, vegan, koşer, vejetaryen) sonucu yeniden hesaplatır.
  const symbols = effectiveSymbols(symInfo);
  // Semboller ve alkol hassasiyeti ayarı sonucu yeniden hesaplatır.
  const current: State =
    base.kind === 'ready' && (symbols.length || strictAlcohol)
      ? {
          ...base,
          analysis: analyze({
            ingredientsText: base.text,
            additives: base.product?.additives,
            labels: base.product?.labels,
            symbols,
            strictAlcohol,
          }),
        }
      : base;
  const shownVerdict = current.kind === 'ready' ? current.analysis.verdict : undefined;
  const symbolKey = symbols.join(',') + (strictAlcohol ? '|strict' : '');
  useEffect(() => {
    // Semboller sonucu değiştirdiyse geçmişteki kaydı da güncelle.
    if (!code || !symbolKey || current.kind !== 'ready' || !current.analysis.hasIngredients) return;
    addScan({
      code,
      name: current.product?.name ?? '',
      brand: current.product?.brand ?? '',
      verdict: current.analysis.verdict,
      certified: current.analysis.certified,
      at: Date.now(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, symbolKey, shownVerdict]);
  // "Helal" ifadesi sadece ambalajında helal sertifikası olan ürünlerde kullanılır.
  const certifiedOk = current.kind === 'ready' && current.analysis.certified && current.analysis.verdict === 'helal';
  const logoOk = current.kind === 'ready' && current.analysis.halalLogo && current.analysis.verdict === 'helal';
  const symbolCleared =
    current.kind === 'ready' && current.analysis.verdict === 'helal' && !certifiedOk && !logoOk && current.analysis.clearedBy
      ? current.analysis.clearedBy
      : undefined;
  // Sonuç kutusunda kısa özet: hangi maddeler yüzünden uygun değil / şüpheli.
  const summary: ['haram' | 'supheli', string][] =
    current.kind === 'ready'
      ? (['haram', 'supheli'] as const)
          .map((st): ['haram' | 'supheli', string] => {
            const names = [...new Set(current.analysis.findings.filter((f) => f.status === st).map((f) => f.match))];
            return [st, names.length > 4 ? `${names.slice(0, 4).join(', ')}…` : names.join(', ')];
          })
          .filter(([, list]) => !!list)
      : [];
  const needsEntry =
    !typedResult && !manual && (state.kind === 'notFound' || (state.kind === 'ready' && state.analysis.verdict === 'unknown'));

  return (
    <>
      <Stack.Screen options={{ title: t.halal.resultTitle }} />
      <ScrollView
        ref={scrollRef}
        style={styles.safe}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
      >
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
            {current.kind === 'error' && (
              <Pressable style={styles.primaryBtn} onPress={retry} accessibilityRole="button">
                <Text style={styles.primaryText}>{t.halal.retry}</Text>
              </Pressable>
            )}
          </View>
        )}

        {needsEntry && state.kind === 'notFound' && (
          <IngredientEntry askName canShare={!!code} onAnalyze={onTyped} autoPrompt={!draft} initialText={draft} />
        )}

        {current.kind === 'ready' && (
          <>
            {current.product && (
              <View style={styles.productRow}>
                {current.product.image ? (
                  <Image source={{ uri: current.product.image }} style={styles.image} resizeMode="contain" />
                ) : (
                  <View style={[styles.image, styles.imagePlaceholder]}>
                    <Ionicons name="cube-outline" size={28} color={colors.textMuted} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.title} numberOfLines={3}>
                    {current.product.name || t.halal.unnamed}
                  </Text>
                  {!!current.product.brand && <Text style={styles.muted}>{current.product.brand}</Text>}
                  <Text style={styles.muted}>{current.product.code}</Text>
                </View>
              </View>
            )}

            {!!current.community && (
              <View style={styles.communityBox}>
                <Ionicons name="people-outline" size={20} color={colors.gold} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.shareTitle}>{t.halal.communitySource(current.community)}</Text>
                  {current.community < 2 && <Text style={styles.muted}>{t.halal.communityNote}</Text>}
                </View>
              </View>
            )}

            <View style={[styles.verdict, { borderColor: VERDICT_COLOR[current.analysis.verdict] }]}>
              <Ionicons
                name={certifiedOk || logoOk ? 'shield-checkmark' : VERDICT_ICON[current.analysis.verdict]}
                size={64}
                color={VERDICT_COLOR[current.analysis.verdict]}
              />
              <Text style={[styles.verdictText, { color: VERDICT_COLOR[current.analysis.verdict] }]}>
                {certifiedOk ? t.halal.verdictCertified : logoOk ? t.halal.verdictLogo : t.halal.verdict[current.analysis.verdict]}
              </Text>
              <Text style={styles.verdictNote}>
                {certifiedOk
                  ? t.halal.certifiedNote
                  : logoOk
                    ? t.halal.logoNote
                    : symbolCleared
                      ? t.halal.symbolClearedNote(t.halal.symbols.names[symbolCleared === 'kosher' ? 'kosher' : symbolCleared === 'vegan' ? 'vegan' : 'vegetarian'])
                      : t.halal.verdictNote[current.analysis.verdict]}
              </Text>
              <View style={styles.tags}>
                {current.analysis.certified && !certifiedOk && <Text style={styles.tag}>✓ {t.halal.certified}</Text>}
                {current.analysis.vegan ? (
                  <Text style={styles.tag}>🌱 {t.halal.vegan}</Text>
                ) : (
                  current.analysis.vegetarian && <Text style={styles.tag}>🌱 {t.halal.vegetarian}</Text>
                )}
              </View>
              {summary.length > 0 && (
                <View style={styles.summary}>
                  {summary.map(([status, list]) => (
                    <Text key={status} style={styles.summaryLine}>
                      <Text style={{ color: VERDICT_COLOR[status], fontWeight: '800' }}>{t.halal.summary[status]}: </Text>
                      {list}
                    </Text>
                  ))}
                </View>
              )}
            </View>

            {needsEntry && (
              <IngredientEntry askName={!fromOff?.name} canShare={!!code} onAnalyze={onTyped} autoPrompt={!draft} initialText={draft} />
            )}

            {current.analysis.alcoholRisk.length > 0 && (
              <View style={styles.alcoholBox}>
                <View style={styles.alcoholHead}>
                  <Ionicons name="wine" size={22} color={colors.doubtful} />
                  <Text style={styles.alcoholTitle}>{t.halal.alcoholRisk.title}</Text>
                </View>
                {current.analysis.alcoholRisk.map((r) => (
                  <Text key={r.kind} style={styles.alcoholText}>
                    • {t.halal.alcoholRisk[r.kind](r.match)}
                  </Text>
                ))}
                {showAlcNote && <Text style={styles.alcoholNote}>{t.halal.alcoholRisk.note}</Text>}
                <Pressable onPress={() => setShowAlcNote((v) => !v)} hitSlop={8} accessibilityRole="button">
                  <Text style={styles.moreLink}>{showAlcNote ? t.halal.lessInfo : t.halal.moreInfo}</Text>
                </Pressable>
              </View>
            )}

            {pendingShare && (
              <View style={[styles.communityBox, { flexDirection: 'column', alignItems: 'stretch', gap: space(3) }]}>
                <View style={{ flexDirection: 'row', gap: space(3) }}>
                  <Ionicons name="people-outline" size={20} color={colors.gold} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.shareTitle}>{t.halal.shareAsk}</Text>
                    <Text style={styles.muted}>{t.halal.shareNote}</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: space(3) }}>
                  <Pressable style={[styles.outlineBtn, { flex: 1 }]} onPress={() => setPendingShare(null)} accessibilityRole="button">
                    <Text style={styles.outlineBtnText}>{t.halal.shareNo}</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.outlineBtn, { flex: 1, backgroundColor: colors.gold, borderColor: colors.gold }]}
                    onPress={confirmShare}
                    disabled={sharing}
                    accessibilityRole="button"
                  >
                    {sharing ? <ActivityIndicator color={colors.bg} /> : <Text style={[styles.outlineBtnText, { color: colors.bg }]}>{t.halal.shareYes}</Text>}
                  </Pressable>
                </View>
              </View>
            )}

            {shared && (
              <View style={styles.communityBox}>
                <Ionicons name="heart-outline" size={20} color={colors.gold} />
                <Text style={[styles.muted, { flex: 1, color: colors.text }]}>{t.halal.sharedThanks}</Text>
              </View>
            )}

            {!!code && (
              <SymbolsCard
                code={code}
                labels={current.product?.labels}
                hasDoubt={current.analysis.findings.some((f) => f.status === 'supheli')}
                onChange={setSymInfo}
              />
            )}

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
                <Text style={styles.sectionTitle}>{current.analysis.clearedBy && current.analysis.clearedBy !== 'certified' ? t.halal.clearedBySymbol : t.halal.cleared}</Text>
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
                {(typed || manual) && (
                  <Pressable
                    style={[styles.outlineBtn, { alignSelf: 'flex-start', paddingHorizontal: space(4) }]}
                    onPress={() => (typed ? editTyped() : router.back())}
                    accessibilityRole="button"
                  >
                    <Ionicons name="create-outline" size={18} color={colors.gold} />
                    <Text style={styles.outlineBtnText}>{t.halal.editText}</Text>
                  </Pressable>
                )}
              </View>
            )}

            <Text style={styles.footer}>
              {current.community ? `${t.halal.sourceCommunity}\n` : current.product && !typed ? `${t.halal.sourceOff}\n` : ''}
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
  imagePlaceholder: { backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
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
  verdictText: { fontSize: 28, fontWeight: '900', letterSpacing: 1, textAlign: 'center' },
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
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(2),
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: radius.md,
    paddingVertical: space(2.5),
    paddingHorizontal: space(2),
  },
  outlineBtnText: { color: colors.gold, fontSize: 15, fontWeight: '700', flexShrink: 1 },
  errorText: { color: colors.haram, fontSize: 13 },
  summary: { alignSelf: 'stretch', gap: 4, marginTop: space(2), paddingTop: space(3), borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  summaryLine: { color: colors.text, fontSize: 14, textAlign: 'center' },
  moreLink: { color: colors.doubtful, fontSize: 13, fontWeight: '700' },
  alcoholBox: { borderWidth: 2, borderColor: colors.doubtful, borderRadius: radius.md, padding: space(4), gap: space(2), backgroundColor: 'rgba(232,182,76,0.10)' },
  alcoholHead: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  alcoholTitle: { color: colors.doubtful, fontSize: 17, fontWeight: '800', flex: 1 },
  alcoholText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  alcoholNote: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  hintBox: { flexDirection: 'row', gap: space(2), backgroundColor: colors.goldSoft, borderRadius: radius.sm, padding: space(3) },
  textArea: { minHeight: 120, maxHeight: 200, color: colors.text, fontSize: 15, backgroundColor: colors.bg, borderRadius: radius.md, padding: space(3) },
  nameInput: { color: colors.text, fontSize: 15, backgroundColor: colors.bg, borderRadius: radius.md, padding: space(3) },
  shareRow: { flexDirection: 'row', alignItems: 'center', gap: space(3) },
  shareTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
  communityBox: { flexDirection: 'row', gap: space(3), alignItems: 'center', backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: space(3) },
  primaryBtn: { backgroundColor: colors.gold, borderRadius: radius.full, paddingVertical: space(3), paddingHorizontal: space(6) },
  primaryText: { color: colors.bg, fontWeight: '800', fontSize: 16 },
  footer: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
