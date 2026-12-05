// Fotoğraflardan barkod: markette çekilen barkod fotoğrafları sonradan toplu olarak okunur,
// her ürünün sonucu listede görünür. Ürüne dokununca ayrıntılı sonuç açılır.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { VERDICT_COLOR, VERDICT_ICON } from '@/components/verdict';
import { effectiveSymbols, fetchCommunity, fetchSymbols } from '@/lib/community';
import { analyze, Verdict } from '@/lib/halalEngine';
import { useT } from '@/lib/i18n';
import { fetchProduct, NotFoundError, Product } from '@/lib/openFoodFacts';
import { pickBarcodePhotos, PhotoReadError, readBarcodes } from '@/lib/photoBarcode';
import { addScan } from '@/lib/scanHistory';
import { useSettings } from '@/lib/settings';
import { colors, radius, space } from '@/lib/theme';

type Info = { name: string; brand: string; verdict?: Verdict; certified?: boolean; halalLogo?: boolean; alcoholRisk?: boolean };
type Row =
  | { key: string; uri: string; kind: 'reading' }
  | { key: string; uri: string; kind: 'error'; error: PhotoReadError }
  | { key: string; uri: string; kind: 'code'; code: string; unverified?: boolean; info?: Info | 'none' | 'loading' };

async function lookup(code: string, lang: Parameters<typeof fetchProduct>[1], strictAlcohol: boolean): Promise<Info | 'none'> {
  let product: Product | null = null;
  try {
    product = await fetchProduct(code, lang);
  } catch (e) {
    if (!(e instanceof NotFoundError)) throw e;
  }
  let text = product?.ingredientsText ?? '';
  let name = product?.name ?? '';
  let brand = product?.brand ?? '';
  if (!text) {
    const c = await fetchCommunity(code);
    if (c) {
      text = c.ingredientsText;
      name = name || c.name;
      brand = brand || c.brand;
    }
  }
  if (!text && !product) return 'none';
  if (!text) return { name, brand };
  const symbols = effectiveSymbols(await fetchSymbols(code));
  const a = analyze({ ...(product ?? { additives: [], labels: [] }), ingredientsText: text, symbols, strictAlcohol });
  addScan({ code, name, brand, verdict: a.verdict, certified: a.certified, at: Date.now() });
  return { name, brand, verdict: a.verdict, certified: a.certified, halalLogo: a.halalLogo, alcoholRisk: a.alcoholRisk.length > 0 };
}

export default function PhotosScreen() {
  const { t, lang } = useT();
  const { settings } = useSettings();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const started = useRef(false);

  const update = (key: string, fn: (r: Row) => Row[]) => setRows((rs) => rs.flatMap((r) => (r.key === key ? fn(r) : [r])));

  const choose = async () => {
    let uris: string[];
    try {
      uris = await pickBarcodePhotos();
    } catch {
      Alert.alert(t.halal.photos.title, t.halal.photos.permission);
      return;
    }
    if (!uris.length) return;
    const fresh: Row[] = uris.map((uri, i) => ({ key: `${Date.now()}-${i}`, uri, kind: 'reading' }));
    setRows((rs) => [...fresh, ...rs]);
    setBusy(true);
    // Sırayla okunur: telefon yorulmaz, sunucu sınırı aşılmaz.
    for (const row of fresh) {
      let codes: string[];
      let unverified: boolean | undefined;
      try {
        ({ codes, unverified } = await readBarcodes(row.uri));
      } catch (e) {
        update(row.key, (r) => [{ key: r.key, uri: r.uri, kind: 'error', error: (typeof e === 'string' ? e : 'failed') as PhotoReadError }]);
        continue;
      }
      update(row.key, (r) => codes.map((code, i) => ({ key: `${r.key}-${i}`, uri: r.uri, kind: 'code', code, unverified, info: 'loading' })));
      for (const [i, code] of codes.entries()) {
        const k = `${row.key}-${i}`;
        lookup(code, lang, settings.strictAlcohol)
          .then((info) => update(k, (r) => [{ ...(r as Extract<Row, { kind: 'code' }>), info }]))
          .catch(() => update(k, (r) => [{ ...(r as Extract<Row, { kind: 'code' }>), info: undefined }]));
      }
    }
    setBusy(false);
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    choose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ScrollView style={styles.safe} contentContainerStyle={styles.content}>
      <View style={styles.tip}>
        <Ionicons name="bulb-outline" size={22} color={colors.gold} />
        <Text style={styles.tipText}>{t.halal.photos.tip}</Text>
      </View>
      <Text style={styles.note}>{t.halal.photos.note}</Text>
      <Pressable style={[styles.primaryBtn, busy && { opacity: 0.6 }]} disabled={busy} onPress={choose} accessibilityRole="button">
        {busy ? <ActivityIndicator color={colors.bg} /> : <Ionicons name="images" size={20} color={colors.bg} />}
        <Text style={styles.primaryText}>{busy ? t.halal.photos.reading : t.halal.photos.choose}</Text>
      </Pressable>

      {rows.map((r) => {
        const open = r.kind === 'code' ? () => router.push({ pathname: '/urun', params: { code: r.code } }) : undefined;
        const info = r.kind === 'code' && typeof r.info === 'object' ? r.info : undefined;
        const verdict = info?.verdict;
        const color = verdict ? VERDICT_COLOR[verdict] : colors.textMuted;
        return (
          <Pressable key={r.key} style={styles.row} onPress={open} disabled={!open} accessibilityRole={open ? 'button' : undefined}>
            <Image source={{ uri: r.uri }} style={styles.thumb} />
            <View style={{ flex: 1, gap: 2 }}>
              {r.kind === 'reading' && <Text style={styles.muted}>{t.halal.photos.readingOne}</Text>}
              {r.kind === 'error' && <Text style={styles.muted}>{t.halal.photos.errors[r.error] ?? t.halal.photos.errors.failed}</Text>}
              {r.kind === 'code' && (
                <>
                  <Text style={styles.name} numberOfLines={2}>
                    {info?.name || (r.info === 'none' ? t.halal.photos.notInDb : r.info === 'loading' ? '…' : t.halal.unnamed)}
                  </Text>
                  {!!info?.brand && <Text style={styles.muted}>{info.brand}</Text>}
                  <Text style={styles.muted}>{r.code}</Text>
                  {r.unverified && r.info === 'none' && <Text style={styles.warn}>{t.halal.photos.unverified}</Text>}
                  {verdict && (
                    <Text style={[styles.verdict, { color }]}>
                      {info?.certified && verdict === 'helal'
                        ? t.halal.verdictCertified
                        : info?.halalLogo && verdict === 'helal'
                          ? t.halal.verdictLogo
                          : t.halal.verdict[verdict]}
                    </Text>
                  )}
                  {info?.alcoholRisk && <Text style={styles.warn}>🍷 {t.halal.alcoholRisk.title}</Text>}
                  {(r.info === 'none' || (info && !verdict)) && <Text style={styles.muted}>{t.halal.photos.addIngredients}</Text>}
                </>
              )}
            </View>
            {r.kind === 'reading' || (r.kind === 'code' && r.info === 'loading') ? (
              <ActivityIndicator color={colors.gold} />
            ) : r.kind === 'error' ? (
              <Ionicons name="alert-circle-outline" size={26} color={colors.textMuted} />
            ) : (
              <Ionicons name={info?.certified && verdict === 'helal' ? 'shield-checkmark' : verdict ? VERDICT_ICON[verdict] : 'chevron-forward'} size={28} color={color} />
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space(4), gap: space(3), paddingBottom: space(12) },
  tip: { flexDirection: 'row', gap: space(3), alignItems: 'center', backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: space(3) },
  tipText: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 20 },
  note: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  primaryBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: space(2),
    backgroundColor: colors.gold,
    borderRadius: radius.full,
    paddingVertical: space(3),
  },
  primaryText: { color: colors.bg, fontWeight: '800', fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(3), backgroundColor: colors.surface, borderRadius: radius.md, padding: space(3) },
  thumb: { width: 64, height: 64, borderRadius: radius.sm, backgroundColor: colors.bg },
  name: { color: colors.text, fontSize: 16, fontWeight: '700' },
  verdict: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  muted: { color: colors.textMuted, fontSize: 13 },
  warn: { color: colors.doubtful, fontSize: 13 },
});
