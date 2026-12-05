// Kıble pusulası: telefonun pusulasıyla kadranı döndürür, Kâbe işareti kıble yönünü gösterir.
// Telefonun üst kenarı kıbleye dönünce işaret altın rengine döner ve telefon titrer.
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/lib/i18n';
import { qiblaDirection } from '@/lib/prayer';
import { useSettings } from '@/lib/settings';
import { colors, radius, space } from '@/lib/theme';

const DIAL = 300;
const ALIGN_TOLERANCE = 5; // derece
const KAABA = { lat: 21.4225, lng: 39.8262 };
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);

function distanceKm(lat: number, lng: number) {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(KAABA.lat - lat);
  const dLng = r(KAABA.lng - lng);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(r(lat)) * Math.cos(r(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Kadran üzerinde merkezden belli bir açıya yerleştirilmiş öğe. */
function AtAngle({ angle, children }: { angle: number; children: React.ReactNode }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', transform: [{ rotate: `${angle}deg` }] }]}>
      {children}
    </View>
  );
}

function KaabaIcon({ active }: { active: boolean }) {
  return (
    <View style={[styles.kaaba, active && { borderColor: colors.gold, transform: [{ scale: 1.15 }] }]}>
      <View style={styles.kaabaBand} />
    </View>
  );
}

type Status = 'starting' | 'ok' | 'denied' | 'unsupported';

export default function QiblaScreen() {
  const { t } = useT();
  const { settings } = useSettings();
  const place = settings.place;
  const qibla = qiblaDirection(place);
  // Web'de pusula sensörü yok. ?demo=<derece> sadece web'de, mağaza ekran görüntüleri içindir.
  const { demo } = useLocalSearchParams<{ demo?: string }>();
  const demoHeading = Platform.OS === 'web' && typeof demo === 'string' && demo !== '' ? Number(demo) : NaN;
  const hasDemo = !Number.isNaN(demoHeading);
  const [status, setStatus] = useState<Status>(hasDemo ? 'ok' : Platform.OS === 'web' ? 'unsupported' : 'starting');
  const [heading, setHeading] = useState<number | null>(hasDemo ? demoHeading : null);
  const [rotation] = useState(() => new Animated.Value(hasDemo ? -demoHeading : 0));
  const unwrapped = useRef<number | null>(null);
  const wasAligned = useRef(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let sub: Location.LocationSubscription | undefined;
    let cancelled = false;
    (async () => {
      try {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (!perm.granted) return setStatus('denied');
        const s = await Location.watchHeadingAsync((h) => {
          const v = h.trueHeading >= 0 ? h.trueHeading : h.magHeading;
          if (v < 0 || Number.isNaN(v)) return;
          // Açıyı 359° → 0° geçişinde kadran ters yöne dönmesin diye "açılmış" olarak tut.
          const prev = unwrapped.current;
          const next = prev === null ? v : prev + ((((v - prev) % 360) + 540) % 360) - 180;
          unwrapped.current = next;
          Animated.timing(rotation, { toValue: -next, duration: 120, easing: Easing.linear, useNativeDriver: true }).start();
          setHeading(v);
          setStatus('ok');
        });
        if (cancelled) s.remove();
        else sub = s;
      } catch {
        setStatus('unsupported');
      }
    })();
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, [rotation]);

  const diff = heading === null ? null : ((((qibla - heading) % 360) + 540) % 360) - 180; // + ise sağa dön
  const aligned = diff !== null && Math.abs(diff) <= ALIGN_TOLERANCE;

  useEffect(() => {
    if (aligned && !wasAligned.current) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    wasAligned.current = aligned;
  }, [aligned]);

  const spin = rotation.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });
  const km = Math.round(distanceKm(place.lat, place.lng)).toLocaleString(t.locale);

  let instruction = t.qibla.instruction;
  if (status === 'denied') instruction = t.qibla.denied;
  else if (status === 'unsupported') instruction = t.qibla.unsupported;
  else if (aligned) instruction = t.qibla.aligned;
  else if (diff !== null) instruction = diff > 0 ? t.qibla.turnRight(Math.round(diff)) : t.qibla.turnLeft(Math.round(-diff));

  return (
    <>
      <Stack.Screen options={{ title: t.qibla.title }} />
      <ScrollView style={styles.safe} contentContainerStyle={styles.container}>
        <Text style={[styles.instruction, aligned && { color: colors.gold }]}>{instruction}</Text>

        <View style={styles.dialWrap}>
          {/* Sabit gösterge: telefonun baktığı yön */}
          <View style={styles.pointer}>
            <Ionicons name="caret-down" size={30} color={aligned ? colors.gold : colors.text} />
          </View>
          <Animated.View
            style={[
              styles.dial,
              aligned && { borderColor: colors.gold },
              status === 'ok' ? { transform: [{ rotate: spin }] } : null,
            ]}
          >
            {TICKS.map((a) => (
              <AtAngle key={a} angle={a}>
                <View style={[styles.tick, a % 30 === 0 && styles.tickMajor, a === 0 && { backgroundColor: colors.haram }]} />
              </AtAngle>
            ))}
            {t.qibla.cardinals.map((c, i) => (
              <AtAngle key={c} angle={i * 90}>
                <Text style={[styles.cardinal, i === 0 && { color: colors.haram }]}>{c}</Text>
              </AtAngle>
            ))}
            {/* Kıble çizgisi ve Kâbe işareti */}
            <AtAngle angle={qibla}>
              <View style={{ alignItems: 'center', marginTop: 6 }}>
                <KaabaIcon active={aligned} />
                <View style={[styles.qiblaLine, aligned && { backgroundColor: colors.gold }]} />
              </View>
            </AtAngle>
            <View style={styles.hub} />
          </Animated.View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoCard}>
            <Text style={styles.infoValue}>{Math.round(qibla)}°</Text>
            <Text style={styles.infoLabel}>{t.qibla.angleShort}</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoValue}>{heading === null ? '–' : `${Math.round(heading)}°`}</Text>
            <Text style={styles.infoLabel}>{t.qibla.heading}</Text>
          </View>
        </View>
        <Text style={styles.note}>{t.qibla.distance(km)}</Text>
        <Text style={styles.note}>{t.qibla.calibrate}</Text>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space(5), gap: space(5), alignItems: 'center', paddingBottom: space(10) },
  instruction: { color: colors.text, fontSize: 20, fontWeight: '700', textAlign: 'center', minHeight: 56 },
  dialWrap: { width: DIAL, height: DIAL + 30, alignItems: 'center', justifyContent: 'flex-end' },
  pointer: { position: 'absolute', top: 0, zIndex: 2 },
  dial: {
    width: DIAL,
    height: DIAL,
    borderRadius: DIAL / 2,
    backgroundColor: colors.surface,
    borderWidth: 3,
    borderColor: colors.border,
  },
  tick: { width: 2, height: 8, backgroundColor: colors.textMuted, marginTop: 4, opacity: 0.6 },
  tickMajor: { height: 14, width: 3, opacity: 1, backgroundColor: colors.text },
  cardinal: { color: colors.text, fontSize: 20, fontWeight: '800', marginTop: 22 },
  kaaba: {
    width: 30,
    height: 30,
    backgroundColor: '#111',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.text,
    overflow: 'hidden',
  },
  kaabaBand: { height: 5, backgroundColor: colors.gold, marginTop: 6 },
  qiblaLine: { width: 4, height: DIAL / 2 - 52, backgroundColor: colors.text, borderRadius: 2, opacity: 0.85 },
  hub: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.gold,
    left: DIAL / 2 - 8 - 3,
    top: DIAL / 2 - 8 - 3,
  },
  infoRow: { flexDirection: 'row', gap: space(3), alignSelf: 'stretch', maxWidth: 420, width: '100%', marginHorizontal: 'auto' },
  infoCard: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), gap: 2, alignItems: 'center' },
  infoValue: { color: colors.gold, fontSize: 24, fontWeight: '800' },
  infoLabel: { color: colors.textMuted, fontSize: 12, textAlign: 'center' },
  note: { color: colors.textMuted, fontSize: 13, textAlign: 'center', lineHeight: 19, maxWidth: 420 },
});
