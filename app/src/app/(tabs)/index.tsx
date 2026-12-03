// Namaz vakitleri ekranı
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  computeDay,
  currentAndNext,
  formatCountdown,
  formatHijri,
  formatLongDate,
  formatTime,
  METHODS,
  qiblaDirection,
} from '@/lib/prayer';
import { useSettings } from '@/lib/settings';
import { colors, radius, space } from '@/lib/theme';

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export default function PrayerTimesScreen() {
  const { settings } = useSettings();
  const now = useNow();
  const [dayOffset, setDayOffset] = useState(0);
  const { place } = settings;

  const live = currentAndNext(place, settings, now);
  const shownDay = dayOffset === 0 ? live.today : computeDay(place, settings, now, dayOffset);
  const shownDate = shownDay[2].time; // öğle vakti, günün tarihini temsil eder
  const qibla = qiblaDirection(place);
  const methodLabel = METHODS.find((m) => m.key === settings.method)?.label;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable style={styles.placeRow} onPress={() => router.push('/konum')} accessibilityRole="button">
          <Ionicons name={settings.placeFromGps ? 'navigate' : 'location-outline'} size={18} color={colors.gold} />
          <Text style={styles.placeText} numberOfLines={1}>
            {place.name}
            {place.country ? `, ${place.country}` : ''}
          </Text>
          <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
        </Pressable>

        {/* Sıradaki vakit kartı */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>{live.next.name} vaktine kalan</Text>
          <Text style={styles.countdown} accessibilityLabel={`Kalan süre ${formatCountdown(live.next.time.getTime() - now.getTime())}`}>
            {formatCountdown(live.next.time.getTime() - now.getTime())}
          </Text>
          <Text style={styles.heroSub}>
            {live.next.name} {formatTime(live.next.time, place.tz)} · Şu an {live.current.name} vakti
          </Text>
        </View>

        {/* Gün seçimi */}
        <View style={styles.dayRow}>
          <Pressable hitSlop={12} onPress={() => setDayOffset((d) => d - 1)} accessibilityLabel="Önceki gün">
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <Pressable onPress={() => setDayOffset(0)} style={{ alignItems: 'center', flex: 1 }}>
            <Text style={styles.dateText}>{formatLongDate(shownDate, place.tz)}</Text>
            <Text style={styles.hijriText}>{formatHijri(shownDate, place.tz)}</Text>
            {dayOffset !== 0 && <Text style={styles.todayLink}>Bugüne dön</Text>}
          </Pressable>
          <Pressable hitSlop={12} onPress={() => setDayOffset((d) => d + 1)} accessibilityLabel="Sonraki gün">
            <Ionicons name="chevron-forward" size={22} color={colors.text} />
          </Pressable>
        </View>

        {/* Vakit listesi */}
        <View style={styles.list}>
          {shownDay.map((p) => {
            const isCurrent = dayOffset === 0 && p.key === live.current.key && live.current.time.getTime() === p.time.getTime();
            return (
              <View key={p.key} style={[styles.row, isCurrent && styles.rowActive]}>
                <Text style={[styles.rowName, isCurrent && styles.rowTextActive]}>{p.name}</Text>
                <Text style={[styles.rowTime, isCurrent && styles.rowTextActive]}>{formatTime(p.time, place.tz)}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoCard}>
            <Ionicons name="compass-outline" size={20} color={colors.gold} />
            <Text style={styles.infoValue}>{Math.round(qibla)}°</Text>
            <Text style={styles.infoLabel}>Kıble (kuzeyden saat yönünde)</Text>
          </View>
          <Pressable style={styles.infoCard} onPress={() => router.push('/ayarlar')}>
            <Ionicons name="calculator-outline" size={20} color={colors.gold} />
            <Text style={styles.infoValue} numberOfLines={2}>
              {methodLabel}
            </Text>
            <Text style={styles.infoLabel}>İkindi: {settings.madhab === 'hanafi' ? 'asr-ı sânî' : 'asr-ı evvel'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space(5), gap: space(4), maxWidth: 560, width: '100%', alignSelf: 'center' },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: space(2), alignSelf: 'center', paddingVertical: space(1) },
  placeText: { color: colors.text, fontSize: 17, fontWeight: '600', maxWidth: 260 },
  hero: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.lg,
    paddingVertical: space(7),
    paddingHorizontal: space(5),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroLabel: { color: colors.textMuted, fontSize: 15 },
  countdown: { color: colors.gold, fontSize: 56, fontWeight: '700', fontVariant: ['tabular-nums'], marginVertical: space(1) },
  heroSub: { color: colors.text, fontSize: 15, textAlign: 'center' },
  dayRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space(1) },
  dateText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  hijriText: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  todayLink: { color: colors.gold, fontSize: 12, marginTop: 4 },
  list: { backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: space(4),
    paddingHorizontal: space(5),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowActive: { backgroundColor: colors.goldSoft },
  rowName: { color: colors.text, fontSize: 17 },
  rowTime: { color: colors.text, fontSize: 17, fontWeight: '600', fontVariant: ['tabular-nums'] },
  rowTextActive: { color: colors.gold, fontWeight: '700' },
  infoRow: { flexDirection: 'row', gap: space(3) },
  infoCard: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), gap: space(1) },
  infoValue: { color: colors.text, fontSize: 16, fontWeight: '700' },
  infoLabel: { color: colors.textMuted, fontSize: 12 },
});
