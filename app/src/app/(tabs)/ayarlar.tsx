// Ayarlar üç grupta: Genel (dil, konum), Namaz vakitleri (yöntem, ikindi, yüksek enlem, bildirimler), Helal kontrolü.
// Çok seçenekli ayarlar kapanır listedir: sadece seçili olan görünür.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { placeCountry, placeName } from '@/lib/cities';
import { LangSetting, useT } from '@/lib/i18n';
import {
  ensurePermission,
  getLastScheduled,
  notificationsSupported,
  onScheduledChange,
  sendTest,
} from '@/lib/notifications';
import { formatLongDate, HIGH_LAT_KEYS, METHOD_KEYS, PRAYER_ORDER, suggestMethod } from '@/lib/prayer';
import { useSettings } from '@/lib/settings';
import { colors, radius, space } from '@/lib/theme';

const BEFORE_OPTIONS = [0, 10, 15, 30, 45];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: space(2) }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Option({ label, note, selected, onPress }: { label: string; note?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, selected && { color: colors.gold }]}>{label}</Text>
        {note && <Text style={styles.note}>{note}</Text>}
      </View>
      {selected && <Ionicons name="checkmark-circle" size={22} color={colors.gold} />}
    </Pressable>
  );
}

const OFFSET_LIMIT = 30;

/** Vakitlere elle dakika ekleme: kapalıyken özet, açılınca her vakit için − / + düğmeleri. */
function OffsetEditor() {
  const { t } = useT();
  const { settings, update } = useSettings();
  const [open, setOpen] = useState(false);
  const offsets = settings.offsets ?? {};
  const changed = PRAYER_ORDER.filter((k) => offsets[k]);
  const fmt = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)} ${t.settings.minShort}`;
  const summary = changed.length
    ? changed.map((k) => `${t.prayers[k]} ${fmt(offsets[k] ?? 0)}`).join(' · ')
    : t.settings.offsetsNone;
  const set = (k: (typeof PRAYER_ORDER)[number], delta: number) => {
    const next = Math.max(-OFFSET_LIMIT, Math.min(OFFSET_LIMIT, (offsets[k] ?? 0) + delta));
    update({ offsets: { ...offsets, [k]: next } });
  };
  if (!open) {
    return (
      <Pressable style={styles.row} onPress={() => setOpen(true)} accessibilityRole="button">
        <View style={{ flex: 1 }}>
          <Text style={[styles.label, changed.length > 0 && { color: colors.gold }]}>{summary}</Text>
        </View>
        <Text style={styles.change}>{t.settings.change}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
    );
  }
  return (
    <>
      <Text style={[styles.note, { paddingHorizontal: space(4), paddingTop: space(3) }]}>{t.settings.offsetsHint}</Text>
      {PRAYER_ORDER.map((k) => {
        const v = offsets[k] ?? 0;
        return (
          <View key={k} style={styles.row}>
            <Text style={[styles.label, { flex: 1 }]}>{t.prayers[k]}</Text>
            <Pressable style={styles.stepBtn} onPress={() => set(k, -1)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${t.prayers[k]} −1`}>
              <Ionicons name="remove" size={20} color={colors.gold} />
            </Pressable>
            <Text style={[styles.stepValue, v !== 0 && { color: colors.gold }]}>{v === 0 ? `0 ${t.settings.minShort}` : fmt(v)}</Text>
            <Pressable style={styles.stepBtn} onPress={() => set(k, 1)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${t.prayers[k]} +1`}>
              <Ionicons name="add" size={20} color={colors.gold} />
            </Pressable>
          </View>
        );
      })}
      <View style={[styles.row, { justifyContent: 'flex-end', borderBottomWidth: 0 }]}>
        {changed.length > 0 && (
          <Pressable onPress={() => update({ offsets: {} })} hitSlop={8} accessibilityRole="button">
            <Text style={styles.change}>{t.settings.offsetsReset}</Text>
          </Pressable>
        )}
        <Pressable onPress={() => setOpen(false)} hitSlop={8} accessibilityRole="button">
          <Text style={[styles.change, { color: colors.gold, fontWeight: '700' }]}>{t.settings.offsetsDone}</Text>
        </Pressable>
      </View>
    </>
  );
}

type PickItem<K> = { key: K; label: string; note?: string };

/** Kapanır seçim listesi: sadece seçili olan görünür, dokununca diğer seçenekler açılır. */
function Picker<K extends string>({ items, value, onChange }: { items: PickItem<K>[]; value: K; onChange: (k: K) => void }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const current = items.find((i) => i.key === value) ?? items[0];
  if (!open) {
    return (
      <Pressable style={styles.row} onPress={() => setOpen(true)} accessibilityRole="button">
        <View style={{ flex: 1 }}>
          <Text style={[styles.label, { color: colors.gold }]}>{current.label}</Text>
          {current.note && <Text style={styles.note}>{current.note}</Text>}
        </View>
        <Text style={styles.change}>{t.settings.change}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
    );
  }
  return (
    <>
      {items.map((i) => (
        <Option
          key={i.key}
          label={i.label}
          note={i.note}
          selected={i.key === value}
          onPress={() => {
            onChange(i.key);
            setOpen(false);
          }}
        />
      ))}
    </>
  );
}

function Group({ icon, title }: { icon: keyof typeof Ionicons.glyphMap; title: string }) {
  return (
    <View style={styles.group}>
      <Ionicons name={icon} size={20} color={colors.gold} />
      <Text style={styles.groupTitle}>{title}</Text>
    </View>
  );
}

function SwitchRow({ label, note, value, onChange }: { label: string; note?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        {note && <Text style={styles.note}>{note}</Text>}
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.gold, false: colors.border }} thumbColor={colors.text} accessibilityLabel={label} />
    </View>
  );
}

function NotificationSection() {
  const { settings, update } = useSettings();
  const { t } = useT();
  const { notif } = settings;
  const [message, setMessage] = useState<string | null>(null);
  const [until, setUntil] = useState(getLastScheduled());
  useEffect(() => onScheduledChange(setUntil), []);

  if (!notificationsSupported) {
    return (
      <Section title={t.notif.section}>
        <View style={styles.row}>
          <Text style={styles.note}>{t.notif.webNote}</Text>
        </View>
      </Section>
    );
  }

  const setNotif = (patch: Partial<typeof notif>) => update({ notif: { ...notif, ...patch } });

  const toggleEnabled = async (v: boolean) => {
    setMessage(null);
    if (v && !(await ensurePermission(t).catch(() => false))) {
      setMessage(t.notif.denied);
      return;
    }
    setNotif({ enabled: v });
  };

  const test = async () => {
    if (!(await ensurePermission(t).catch(() => false))) return setMessage(t.notif.denied);
    await sendTest(t).catch(() => {});
    setMessage(t.notif.testSent);
  };

  return (
    <Section title={t.notif.section}>
      <SwitchRow label={t.notif.enable} note={t.notif.enableNote} value={notif.enabled} onChange={toggleEnabled} />
      {notif.enabled && (
        <>
          <Text style={styles.subhead}>{t.notif.perPrayer}</Text>
          {PRAYER_ORDER.map((key) => (
            <SwitchRow
              key={key}
              label={t.prayers[key]}
              note={key === 'sunrise' ? t.notif.sunriseNote : undefined}
              value={notif.prayers[key]}
              onChange={(v) => setNotif({ prayers: { ...notif.prayers, [key]: v } })}
            />
          ))}
          <Text style={styles.subhead}>{t.notif.before}</Text>
          <View style={styles.chips}>
            {BEFORE_OPTIONS.map((m) => {
              const selected = notif.beforeMin === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setNotif({ beforeMin: m })}
                  style={[styles.chip, selected && styles.chipActive]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextActive]}>{m === 0 ? t.notif.off : t.notif.minutes(m)}</Text>
                </Pressable>
              );
            })}
          </View>
          {until && (
            <View style={styles.row}>
              <Text style={styles.note}>{t.notif.scheduledUntil(formatLongDate(until, settings.place.tz, t.locale))}</Text>
            </View>
          )}
        </>
      )}
      <Pressable style={styles.row} onPress={test} accessibilityRole="button">
        <Ionicons name="notifications-outline" size={20} color={colors.gold} />
        <Text style={[styles.label, { flex: 1, color: colors.gold }]}>{t.notif.test}</Text>
      </Pressable>
      {message && (
        <View style={styles.row}>
          <Text style={styles.note}>{message}</Text>
        </View>
      )}
    </Section>
  );
}

export default function SettingsScreen() {
  const { settings, update } = useSettings();
  const { t, lang } = useT();
  const suggested = suggestMethod(settings.place.tz);
  const langOptions: { key: LangSetting; label: string }[] = [
    { key: 'auto', label: t.settings.langAuto },
    { key: 'tr', label: 'Türkçe' },
    { key: 'de', label: 'Deutsch' },
    { key: 'en', label: 'English' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{t.settings.title}</Text>

        <Group icon="globe-outline" title={t.settings.groupGeneral} />
        <Section title={t.settings.language}>
          <Picker items={langOptions} value={settings.lang} onChange={(k) => update({ lang: k })} />
        </Section>

        <Section title={t.settings.location}>
          <Pressable style={styles.row} onPress={() => router.push('/konum')} accessibilityRole="button">
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: colors.gold }]}>
                {`${placeName(settings.place, lang)}${settings.place.country ? `, ${placeCountry(settings.place, lang)}` : ''}`}
              </Text>
              <Text style={styles.note}>{settings.placeFromGps ? t.settings.fromGps : t.settings.fromList}</Text>
            </View>
            <Text style={styles.change}>{t.settings.change}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        </Section>

        <Group icon="time-outline" title={t.settings.groupPrayer} />
        <Section title={t.settings.method}>
          <Picker
            items={METHOD_KEYS.map((key) => ({
              key,
              label: key === suggested ? `${t.methods[key].label} · ${t.settings.suggested}` : t.methods[key].label,
              note: t.methods[key].note,
            }))}
            value={settings.method}
            onChange={(key) => update({ method: key, methodChosenByUser: true })}
          />
          {settings.method === 'Turkey' && (
            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={18} color={colors.gold} />
              <Text style={styles.infoText}>{t.settings.diyanetNote}</Text>
            </View>
          )}
        </Section>

        <Section title={t.settings.asr}>
          <Picker
            items={[
              { key: 'shafi' as const, label: t.settings.asrStd, note: t.settings.asrStdNote },
              { key: 'hanafi' as const, label: t.settings.asrHanafi, note: t.settings.asrHanafiNote },
            ]}
            value={settings.madhab}
            onChange={(k) => update({ madhab: k })}
          />
        </Section>

        {settings.method !== 'Turkey' && (
          <Section title={t.settings.highLat}>
            <Picker
              items={HIGH_LAT_KEYS.map((key) => ({ key, label: t.highLat[key].label, note: t.highLat[key].note }))}
              value={settings.highLat}
              onChange={(k) => update({ highLat: k })}
            />
          </Section>
        )}

        <Section title={t.settings.offsets}>
          <OffsetEditor />
        </Section>

        <NotificationSection />

        <Group icon="shield-checkmark-outline" title={t.settings.groupHalal} />
        <Section title={t.settings.alcohol}>
          <Picker
            items={[
              { key: 'council' as const, label: t.settings.alcoholCouncil, note: t.settings.alcoholCouncilNote },
              { key: 'strict' as const, label: t.settings.alcoholStrict, note: t.settings.alcoholStrictNote },
            ]}
            value={settings.strictAlcohol ? 'strict' : 'council'}
            onChange={(k) => update({ strictAlcohol: k === 'strict' })}
          />
        </Section>

        <Text style={styles.footer}>{t.settings.footer}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space(5), gap: space(5), maxWidth: 560, width: '100%', alignSelf: 'center' },
  title: { color: colors.text, fontSize: 26, fontWeight: '700' },
  sectionTitle: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    marginTop: space(3),
    paddingTop: space(4),
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  groupTitle: { color: colors.text, fontSize: 19, fontWeight: '800' },
  change: { color: colors.textMuted, fontSize: 13 },
  infoBox: { flexDirection: 'row', gap: space(2), padding: space(4), alignItems: 'flex-start' },
  infoText: { flex: 1, color: colors.textMuted, fontSize: 13, lineHeight: 19 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: { color: colors.text, fontSize: 15, fontWeight: '600', minWidth: 64, textAlign: 'center' },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingVertical: space(3),
    paddingHorizontal: space(4),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  label: { color: colors.text, fontSize: 16 },
  note: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  subhead: { color: colors.textMuted, fontSize: 13, paddingHorizontal: space(4), paddingTop: space(4), paddingBottom: space(1) },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), paddingHorizontal: space(4), paddingBottom: space(4), paddingTop: space(1) },
  chip: {
    paddingHorizontal: space(4),
    paddingVertical: space(2),
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  chipActive: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.text, fontSize: 14 },
  chipTextActive: { color: colors.bg, fontWeight: '700' },
  footer: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
