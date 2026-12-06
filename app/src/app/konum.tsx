// Konum seçme ekranı: GPS ile otomatik veya listeden şehir seçimi.
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { CITIES, normalize, Place, placeCountry, placeName } from '@/lib/cities';
import { useT } from '@/lib/i18n';
import { deviceTz, useSettings } from '@/lib/settings';
import { colors, radius, space } from '@/lib/theme';

export default function LocationScreen() {
  const { settings, update } = useSettings();
  const { t, lang } = useT();
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const q = normalize(query.trim());
  const results = q
    ? CITIES.filter((c) =>
        [c.name, c.de ?? '', placeName(c, 'en'), c.country, placeCountry(c, 'de'), placeCountry(c, 'en')].some((x) => normalize(x).includes(q)),
      )
    : CITIES;

  const choose = (place: Place, fromGps = false) => {
    update({ place, placeFromGps: fromGps });
    router.back();
  };

  const useGps = async () => {
    setError(null);
    setBusy(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        setError(t.location.denied);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude: lat, longitude: lng } = pos.coords;
      let name = t.location.myLocation;
      let country = '';
      try {
        const [addr] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
        if (addr) {
          // En yerel ad seçilir (şehir, ilçe, bölge). Kırsal yerlerde "Division No. 22, Unorganized" gibi
          // adlar gelebilir; "Unorganized" kısmı atılır, idari bölge adı yine de yakın bir referans olarak kalır.
          const clean = (x?: string | null) => (x ?? '').replace(/,?\s*unorganized$/i, '').trim();
          const local = [addr.city, addr.district, addr.subregion].map(clean).find((x) => !!x && !/^unorganized$/i.test(x));
          name = local || clean(addr.region) || name;
          country = [local ? addr.region : '', addr.country].filter(Boolean).join(', ');        }
      } catch {
        // Adres bulunamazsa koordinatla devam et.
      }
      choose({ name, country, lat, lng, tz: deviceTz }, true);
    } catch {
      setError(t.location.failed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable style={styles.gpsButton} onPress={useGps} disabled={busy} accessibilityRole="button">
        {busy ? <ActivityIndicator color={colors.bg} /> : <Ionicons name="navigate" size={20} color={colors.bg} />}
        <Text style={styles.gpsText}>{t.location.useGps}</Text>
      </Pressable>
      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={t.location.search}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={results}
        keyExtractor={(c) => `${c.name}-${c.country}`}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        renderItem={({ item }) => {
          const selected = !settings.placeFromGps && item.name === settings.place.name && item.country === settings.place.country;
          return (
            <Pressable style={styles.row} onPress={() => choose(item)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.city}>{placeName(item, lang)}</Text>
                <Text style={styles.country}>{placeCountry(item, lang)}</Text>
              </View>
              {selected && <Ionicons name="checkmark" size={20} color={colors.gold} />}
            </Pressable>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>{t.location.empty}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: space(4), gap: space(3) },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(2),
    backgroundColor: colors.gold,
    borderRadius: radius.md,
    paddingVertical: space(4),
  },
  gpsText: { color: colors.bg, fontWeight: '700', fontSize: 16 },
  error: { color: colors.haram, fontSize: 14 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: space(3),
  },
  input: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: space(3) },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: space(3),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  city: { color: colors.text, fontSize: 16 },
  country: { color: colors.textMuted, fontSize: 13 },
  empty: { color: colors.textMuted, textAlign: 'center', marginTop: space(6) },
});
