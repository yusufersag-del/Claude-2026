// Namaz vakitleri ekranı
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { placeCountry, placeName } from '@/lib/cities';
import { useT } from '@/lib/i18n';
import { ensurePermission, notificationsSupported } from '@/lib/notifications';
import {
  computeDay,
  currentAndNext,
  formatCountdown,
  formatHijri,
  formatLongDate,
  formatTime,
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

function NotificationPrompt() {
  const { settings, update } = useSettings();
  const { t } = useT();
  if (!notificationsSupported || settings.notifPromptDone || settings.notif.enabled) return null;

  const enable = async () => {
    const granted = await ensurePermission(t).catch(() => false);
    update({ notifPromptDone: true, ...(granted ? { notif: { ...settings.notif, enabled: true } } : {}) });
  };

  return (
    <View style={styles.prompt}>
      <Ionicons name="notifications-outline" size={24} color={colors.gold} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.promptTitle}>{t.times.notifCardTitle}</Text>
        <Text style={styles.promptText}>{t.times.notifCardText}</Text>
        <View style={styles.promptButtons}>
          <Pressable style={styles.promptPrimary} onPress={enable} accessibilityRole="button">
            <Text style={styles.promptPrimaryText}>{t.times.notifCardOn}</Text>
          </Pressable>
          <Pressable style={styles.promptSecondary} onPress={() => update({ notifPromptDone: true })} accessibilityRole="button">
            <Text style={styles.promptSecondaryText}>{t.times.notifCardLater}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export default function PrayerTimesScreen() {
  const { settings } = useSettings();
  const { t, lang } = useT();
  const now = useNow();
  const [dayOffset, setDayOffset] = useState(0);
  const { place } = settings;
  const fmt = (d: Date) => formatTime(d, place.tz, t.locale);

  const live = currentAndNext(place, settings, now);
  const shownDay = dayOffset === 0 ? live.today : computeDay(place, settings, now, dayOffset);
  const shownDate = shownDay[2].time; // öğle vakti, günün tarihini temsil eder
  const qibla = qiblaDirection(place);
  const nextName = t.prayers[live.next.key];
  const countdown = formatCountdown(live.next.time.getTime() - now.getTime());

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable style={styles.placeRow} onPress={() => router.push('/konum')} accessibilityRole="button">
          <Ionicons name={settings.placeFromGps ? 'navigate' : 'location-outline'} size={18} color={colors.gold} />
          <Text style={styles.placeText} numberOfLines={1}>
            {placeName(place, lang)}
            {place.country ? `, ${placeCountry(place, lang)}` : ''}
          </Text>
          <Ionicons name="chevron-down" size={16} color={colors.textMuted} />
        </Pressable>
        {settings.placeFromGps && (
          <Text style={styles.gpsNote} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2}>{t.times.gpsNote(`${place.lat.toFixed(3)}°, ${place.lng.toFixed(3)}°`)}</Text>
        )}

        {/* Sıradaki vakit kartı */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel} maxFontSizeMultiplier={1.2}>{t.times.untilNext(nextName)}</Text>
          <Text style={styles.countdown} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.2} accessibilityLabel={t.times.remaining(countdown)}>
            {countdown}
          </Text>
          <Text style={styles.heroSub} maxFontSizeMultiplier={1.2}>{t.times.nextAt(nextName, fmt(live.next.time), t.prayers[live.current.key])}</Text>
        </View>

        <NotificationPrompt />

        {/* Gün seçimi */}
        <View style={styles.dayRow}>
          <Pressable hitSlop={12} onPress={() => setDayOffset((d) => d - 1)} accessibilityLabel={t.times.prevDay}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <Pressable onPress={() => setDayOffset(0)} style={{ alignItems: 'center', flex: 1 }}>
            <Text style={styles.dateText} maxFontSizeMultiplier={1.2}>{formatLongDate(shownDate, place.tz, t.locale)}</Text>
            <Text style={styles.hijriText} maxFontSizeMultiplier={1.2}>{formatHijri(shownDate, place.tz, t.hijriMonths)}</Text>
            {dayOffset !== 0 && <Text style={styles.todayLink}>{t.times.backToToday}</Text>}
          </Pressable>
          <Pressable hitSlop={12} onPress={() => setDayOffset((d) => d + 1)} accessibilityLabel={t.times.nextDay}>
            <Ionicons name="chevron-forward" size={22} color={colors.text} />
          </Pressable>
        </View>

        {/* Vakit listesi */}
        <View style={styles.list}>
          {shownDay.map((p) => {
            const isCurrent = dayOffset === 0 && p.time.getTime() === live.current.time.getTime();
            return (
              <View key={p.key} style={[styles.row, isCurrent && styles.rowActive]}>
                <Text style={[styles.rowName, isCurrent && styles.rowTextActive]} maxFontSizeMultiplier={1.2}>{t.prayers[p.key]}</Text>
                <Text style={[styles.rowTime, isCurrent && styles.rowTextActive]} maxFontSizeMultiplier={1.2}>{fmt(p.time)}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.infoRow}>
          <Pressable style={[styles.infoCard, styles.qiblaCard]} onPress={() => router.push('/kible')} accessibilityRole="button">
            <Ionicons name="compass" size={26} color={colors.gold} />
            <Text style={styles.infoValue}>{Math.round(qibla)}°</Text>
            <Text style={styles.infoLabel}>{t.times.qibla}</Text>
            <View style={styles.qiblaOpen}>
              <Text style={styles.qiblaOpenText}>{t.qibla.open}</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.bg} />
            </View>
          </Pressable>
          <Pressable style={styles.infoCard} onPress={() => router.push('/ayarlar')}>
            <Ionicons name="calculator-outline" size={20} color={colors.gold} />
            <Text style={styles.infoValue} numberOfLines={2}>
              {t.methods[settings.method].label}
            </Text>
            <Text style={styles.infoLabel}>{t.times.asrLabel(settings.madhab === 'hanafi')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  gpsNote: { color: colors.textMuted, fontSize: 12, textAlign: 'center', marginTop: -space(2) },
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space(5), paddingTop: space(3), gap: space(3), maxWidth: 560, width: '100%', alignSelf: 'center' },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: space(2), alignSelf: 'center', paddingVertical: space(1) },
  placeText: { color: colors.text, fontSize: 17, fontWeight: '600', maxWidth: 280 },
  hero: {
    backgroundColor: colors.surfaceHigh,
    borderRadius: radius.lg,
    paddingVertical: space(4),
    paddingHorizontal: space(5),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroLabel: { color: colors.textMuted, fontSize: 15 },
  countdown: { color: colors.gold, fontSize: 50, fontWeight: '700', fontVariant: ['tabular-nums'], marginVertical: space(1) },
  heroSub: { color: colors.text, fontSize: 15, textAlign: 'center' },
  prompt: {
    flexDirection: 'row',
    gap: space(3),
    backgroundColor: colors.goldSoft,
    borderRadius: radius.md,
    padding: space(4),
    borderWidth: 1,
    borderColor: colors.gold,
  },
  promptTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  promptText: { color: colors.textMuted, fontSize: 13 },
  promptButtons: { flexDirection: 'row', gap: space(2), marginTop: space(2) },
  promptPrimary: { backgroundColor: colors.gold, borderRadius: radius.full, paddingVertical: space(2), paddingHorizontal: space(5) },
  promptPrimaryText: { color: colors.bg, fontWeight: '700' },
  promptSecondary: { paddingVertical: space(2), paddingHorizontal: space(3) },
  promptSecondaryText: { color: colors.textMuted },
  dayRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space(1) },
  dateText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  hijriText: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  todayLink: { color: colors.gold, fontSize: 12, marginTop: 4 },
  list: { backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: space(3),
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
  qiblaCard: { borderWidth: 1, borderColor: colors.gold },
  qiblaOpen: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 2,
    backgroundColor: colors.gold,
    borderRadius: radius.full,
    paddingHorizontal: space(3),
    paddingVertical: space(1),
    marginTop: space(1),
  },
  qiblaOpenText: { color: colors.bg, fontSize: 12, fontWeight: '800' },
});
