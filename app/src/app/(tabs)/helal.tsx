// Helal modülü — ön sürüm: E-kodu sorgulama. Barkod tarama sonraki aşamada eklenecek.
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { normalize } from '@/lib/cities';
import { ECODES, Status, STATUS_LABEL } from '@/lib/ecodes';
import { colors, radius, space } from '@/lib/theme';

const STATUS_COLOR: Record<Status, string> = {
  helal: colors.halal,
  supheli: colors.doubtful,
  haram: colors.haram,
};

export default function HalalScreen() {
  const [query, setQuery] = useState('');
  const q = normalize(query.trim()).replace(/\s/g, '');
  const results = q
    ? ECODES.filter(
        (e) => normalize(e.code).includes(q) || normalize(e.code).replace('e', '').startsWith(q) || normalize(e.name).replace(/\s/g, '').includes(q),
      )
    : ECODES;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <Text style={styles.title}>Helal Rehberi</Text>
        <View style={styles.banner}>
          <Ionicons name="barcode-outline" size={22} color={colors.gold} />
          <Text style={styles.bannerText}>Barkod tarama ve içindekiler fotoğrafı analizi yakında. Şimdilik katkı maddelerini (E-kodları) sorgulayabilirsiniz.</Text>
        </View>

        <View style={styles.search}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="E-kodu veya isim (ör. E471, jelatin)"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </View>

        <FlatList
          data={results}
          keyExtractor={(e) => e.code}
          contentContainerStyle={{ gap: space(2), paddingBottom: space(6) }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <Text style={styles.code}>{item.code}</Text>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={[styles.badge, { backgroundColor: STATUS_COLOR[item.status] }]}>
                  <Text style={styles.badgeText}>{STATUS_LABEL[item.status]}</Text>
                </View>
              </View>
              <Text style={styles.source}>Kaynak: {item.source}</Text>
              <Text style={styles.why}>{item.why}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.empty}>Bu kod henüz veritabanımızda yok.</Text>}
          ListFooterComponent={
            <Text style={styles.disclaimer}>
              Bilgiler genel amaçlıdır ve ön sürümdür. Kesin hüküm için ürünün helal sertifikasına bakınız.
            </Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, padding: space(5), gap: space(3), maxWidth: 560, width: '100%', alignSelf: 'center' },
  title: { color: colors.text, fontSize: 26, fontWeight: '700' },
  banner: { flexDirection: 'row', gap: space(3), backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: space(3), alignItems: 'center' },
  bannerText: { color: colors.text, fontSize: 13, flex: 1 },
  search: { flexDirection: 'row', alignItems: 'center', gap: space(2), backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: space(3) },
  input: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: space(3) },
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
