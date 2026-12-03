// Ayarlar: hesaplama yöntemi, ikindi mezhebi, yüksek enlem kuralı.
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HIGH_LAT_OPTIONS, METHODS, suggestMethod } from '@/lib/prayer';
import { useSettings } from '@/lib/settings';
import { colors, radius, space } from '@/lib/theme';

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
    <Pressable style={styles.option} onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.optionLabel, selected && { color: colors.gold }]}>{label}</Text>
        {note && <Text style={styles.optionNote}>{note}</Text>}
      </View>
      {selected && <Ionicons name="checkmark-circle" size={22} color={colors.gold} />}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { settings, update } = useSettings();
  const suggested = suggestMethod(settings.place.tz);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Ayarlar</Text>

        <Section title="Konum">
          <Option
            label={`${settings.place.name}${settings.place.country ? `, ${settings.place.country}` : ''}`}
            note={settings.placeFromGps ? 'GPS ile belirlendi' : 'Listeden seçildi'}
            selected={false}
            onPress={() => router.push('/konum')}
          />
        </Section>

        <Section title="Hesaplama yöntemi">
          {METHODS.map((m) => (
            <Option
              key={m.key}
              label={m.key === suggested ? `${m.label} · önerilen` : m.label}
              note={m.note}
              selected={settings.method === m.key}
              onPress={() => update({ method: m.key, methodChosenByUser: true })}
            />
          ))}
        </Section>

        <Section title="İkindi vakti">
          <Option
            label="Asr-ı evvel (standart)"
            note="Gölge, eşyanın bir katı olunca. Diyanet takvimi ve çoğu kurum bunu kullanır."
            selected={settings.madhab === 'shafi'}
            onPress={() => update({ madhab: 'shafi' })}
          />
          <Option
            label="Asr-ı sânî (Hanefî)"
            note="Gölge, eşyanın iki katı olunca. Hanefî ihtiyatına göre ikindi vakti."
            selected={settings.madhab === 'hanafi'}
            onPress={() => update({ madhab: 'hanafi' })}
          />
        </Section>

        <Section title="Yüksek enlem kuralı">
          {HIGH_LAT_OPTIONS.map((o) => (
            <Option key={o.key} label={o.label} note={o.note} selected={settings.highLat === o.key} onPress={() => update({ highLat: o.key })} />
          ))}
        </Section>

        <Text style={styles.footer}>
          Vakitler, dünyada yaygın kullanılan açık kaynaklı “Adhan” astronomik hesaplama kütüphanesiyle cihazınızda hesaplanır;
          internet gerekmez. Bulunduğunuz yerdeki caminin takvimiyle birkaç dakikalık fark olabilir.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: space(5), gap: space(5), maxWidth: 560, width: '100%', alignSelf: 'center' },
  title: { color: colors.text, fontSize: 26, fontWeight: '700' },
  sectionTitle: { color: colors.textMuted, fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.8 },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, overflow: 'hidden' },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    paddingVertical: space(3),
    paddingHorizontal: space(4),
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  optionLabel: { color: colors.text, fontSize: 16 },
  optionNote: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  footer: { color: colors.textMuted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
