// Helal modülü: barkod tarama, barkod numarası ile sorgu, içindekiler metni analizi,
// son sorgulananlar ve E-kodu rehberi.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VerdictDot } from '@/components/verdict';
import { normalize } from '@/lib/cities';
import { ECODES, Status } from '@/lib/ecodes';
import { useT } from '@/lib/i18n';
import { OcrError, scanIngredients } from '@/lib/ocr';
import { cleanBarcode } from '@/lib/openFoodFacts';
import { clearScans, useScanHistory } from '@/lib/scanHistory';
import { colors, radius, space } from '@/lib/theme';

const STATUS_COLOR: Record<Status, string> = {
  helal: colors.halal,
  supheli: colors.doubtful,
  haram: colors.haram,
};

function Header({ query, setQuery }: { query: string; setQuery: (q: string) => void }) {
  const { t } = useT();
  const history = useScanHistory();
  const [barcode, setBarcode] = useState('');
  const [barcodeError, setBarcodeError] = useState(false);
  const [text, setText] = useState('');
  const [showPaste, setShowPaste] = useState(false);
  const [reading, setReading] = useState(false);
  const [read, setRead] = useState(false);

  // Barkodsuz ürünler için: içindekilerin fotoğrafı okunur, metin kutuya yazılır, kullanıcı kontrol edip analiz eder.
  const runScan = async (source: 'camera' | 'library') => {
    setReading(true);
    try {
      const found = await scanIngredients(source);
      if (found) {
        setText(found);
        setRead(true);
        setShowPaste(true);
      }
    } catch (e) {
      const key = (typeof e === 'string' ? e : 'failed') as OcrError;
      Alert.alert(t.halal.ocrButton, t.halal.ocrErrors[key] ?? t.halal.ocrErrors.failed);
    } finally {
      setReading(false);
    }
  };
  const startScan = () =>
    Alert.alert(t.halal.ocrButton, t.halal.ocrNote, [
      { text: t.dhikr.photoCamera, onPress: () => runScan('camera') },
      { text: t.dhikr.photoLibrary, onPress: () => runScan('library') },
      { text: t.dhikr.cancel, style: 'cancel' },
    ]);

  const lookup = () => {
    const code = cleanBarcode(barcode);
    if (!code) return setBarcodeError(true);
    setBarcodeError(false);
    router.push({ pathname: '/urun', params: { code } });
  };

  return (
    <View style={{ gap: space(3), marginBottom: space(2) }}>
      <Text style={styles.title}>{t.halal.title}</Text>

      <Pressable style={styles.scanButton} onPress={() => router.push('/tara')} accessibilityRole="button">
        <Ionicons name="barcode-outline" size={34} color={colors.bg} />
        <View style={{ flex: 1 }}>
          <Text style={styles.scanTitle}>{t.halal.scan}</Text>
          <Text style={styles.scanNote}>{t.halal.scanNote}</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color={colors.bg} />
      </Pressable>

      <Pressable style={styles.photoButton} onPress={() => router.push('/fotolar')} accessibilityRole="button">
        <Ionicons name="images-outline" size={26} color={colors.gold} />
        <View style={{ flex: 1 }}>
          <Text style={styles.photoTitle}>{t.halal.photos.button}</Text>
          <Text style={styles.photoNote}>{t.halal.photos.buttonNote}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.gold} />
      </Pressable>

      <Pressable
        style={[styles.photoButton, reading && { opacity: 0.6 }]}
        disabled={reading}
        onPress={startScan}
        accessibilityRole="button"
      >
        {reading ? <ActivityIndicator color={colors.gold} /> : <Ionicons name="camera-outline" size={26} color={colors.gold} />}
        <View style={{ flex: 1 }}>
          <Text style={styles.photoTitle}>{reading ? t.halal.ocrReading : t.halal.ocrCard}</Text>
          <Text style={styles.photoNote}>{t.halal.ocrCardNote}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.gold} />
      </Pressable>

      <Pressable style={styles.photoButton} onPress={() => router.push('/semboller')} accessibilityRole="button">
        <Ionicons name="book-outline" size={26} color={colors.gold} />
        <View style={{ flex: 1 }}>
          <Text style={styles.photoTitle}>{t.halal.guide.button}</Text>
          <Text style={styles.photoNote}>{t.halal.guide.buttonNote}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.gold} />
      </Pressable>

      <View style={styles.search}>
        <Ionicons name="keypad-outline" size={18} color={colors.textMuted} />
        <TextInput
          value={barcode}
          onChangeText={setBarcode}
          placeholder={t.halal.barcodePh}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          keyboardType="number-pad"
          returnKeyType="search"
          onSubmitEditing={lookup}
        />
        <Pressable onPress={lookup} style={styles.smallBtn} accessibilityRole="button">
          <Text style={styles.smallBtnText}>{t.halal.go}</Text>
        </Pressable>
      </View>
      {barcodeError && <Text style={styles.error}>{t.halal.invalidBarcode}</Text>}

      <View style={styles.card}>
        <Pressable style={styles.cardHead} onPress={() => setShowPaste((v) => !v)} accessibilityRole="button">
          <Ionicons name="document-text-outline" size={20} color={colors.gold} />
          <Text style={[styles.name, { color: colors.text }]}>{t.halal.pasteTitle}</Text>
          <Ionicons name={showPaste ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
        </Pressable>
        {showPaste && (
          <>
            {read && <Text style={styles.photoNote}>{t.halal.ocrCheck}</Text>}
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
              style={[styles.analyzeBtn, !text.trim() && { opacity: 0.5 }]}
              disabled={!text.trim()}
              onPress={() => router.push({ pathname: '/urun', params: { text } })}
              accessibilityRole="button"
            >
              <Text style={styles.analyzeText}>{t.halal.analyze}</Text>
            </Pressable>
          </>
        )}
      </View>

      {history.length > 0 && (
        <View style={{ gap: space(2) }}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>{t.halal.recent}</Text>
            <Pressable onPress={clearScans} hitSlop={8}>
              <Text style={styles.link}>{t.halal.clear}</Text>
            </Pressable>
          </View>
          <View style={styles.list}>
            {history.slice(0, 8).map((h) => (
              <Pressable
                key={h.code}
                style={styles.historyRow}
                onPress={() => router.push({ pathname: '/urun', params: { code: h.code } })}
              >
                <VerdictDot verdict={h.verdict} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.historyName} numberOfLines={1}>
                    {h.name || h.code}
                  </Text>
                  {!!h.brand && <Text style={styles.source}>{h.brand}</Text>}
                </View>
                <Text style={styles.historyVerdict}>
                  {h.certified && h.verdict === 'helal' ? t.halal.verdictCertified : t.halal.verdict[h.verdict]}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Text style={[styles.sectionTitle, { marginTop: space(2) }]}>{t.halal.ecodes}</Text>
      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t.halal.search}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCapitalize="characters"
          autoCorrect={false}
        />
      </View>
    </View>
  );
}

export default function HalalScreen() {
  const { t, lang } = useT();
  const [query, setQuery] = useState('');
  const q = normalize(query.trim()).replace(/\s/g, '');
  const results = q
    ? ECODES.filter(
        (e) =>
          normalize(e.code).includes(q) ||
          normalize(e.code).replace('e', '').startsWith(q) ||
          [e.tr.name, e.de.name, e.en.name].some((n) => normalize(n).replace(/\s/g, '').includes(q)),
      )
    : ECODES;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={results}
        keyExtractor={(e) => e.code}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        ListHeaderComponent={<Header query={query} setQuery={setQuery} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <Text style={styles.code}>{item.code}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {item[lang].name}
              </Text>
              <View style={[styles.badge, { backgroundColor: STATUS_COLOR[item.status] }]}>
                <Text style={styles.badgeText}>{t.halal.status[item.status]}</Text>
              </View>
            </View>
            <Text style={styles.source}>
              {t.halal.source}: {item[lang].source}
            </Text>
            <Text style={styles.why}>{item[lang].why}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>{t.halal.empty}</Text>}
        ListFooterComponent={<Text style={styles.disclaimer}>{t.halal.disclaimer}</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space(5), gap: space(2), paddingBottom: space(8), maxWidth: 560, width: '100%', alignSelf: 'center' },
  title: { color: colors.text, fontSize: 26, fontWeight: '700' },
  photoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: radius.lg,
    padding: space(4),
  },
  photoTitle: { color: colors.gold, fontSize: 16, fontWeight: '800' },
  photoNote: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    backgroundColor: colors.gold,
    borderRadius: radius.lg,
    padding: space(4),
  },
  scanTitle: { color: colors.bg, fontSize: 20, fontWeight: '800' },
  scanNote: { color: colors.bg, fontSize: 13, opacity: 0.85, marginTop: 2 },
  search: { flexDirection: 'row', alignItems: 'center', gap: space(2), backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: space(3) },
  input: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: space(3) },
  smallBtn: { backgroundColor: colors.surfaceHigh, borderRadius: radius.full, paddingHorizontal: space(3), paddingVertical: space(2) },
  smallBtnText: { color: colors.gold, fontWeight: '700' },
  error: { color: colors.haram, fontSize: 13 },
  textArea: {
    minHeight: 110,
    color: colors.text,
    fontSize: 15,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: space(3),
    marginTop: space(2),
  },
  analyzeBtn: { backgroundColor: colors.gold, borderRadius: radius.full, paddingVertical: space(3), alignItems: 'center', marginTop: space(2) },
  analyzeText: { color: colors.bg, fontWeight: '800', fontSize: 16 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  link: { color: colors.gold, fontSize: 13 },
  list: { backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden' },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingVertical: space(3),
    paddingHorizontal: space(4),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  historyName: { color: colors.text, fontSize: 15 },
  historyVerdict: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), gap: space(1) },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  code: { color: colors.gold, fontWeight: '700', fontSize: 16 },
  name: { color: colors.text, fontSize: 16, flex: 1 },
  badge: { borderRadius: radius.full, paddingHorizontal: space(2), paddingVertical: 2 },
  badgeText: { color: '#0B1A14', fontSize: 11, fontWeight: '800' },
  source: { color: colors.textMuted, fontSize: 13 },
  why: { color: colors.text, fontSize: 14, lineHeight: 20 },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: space(6) },
  disclaimer: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: space(3) },
});
