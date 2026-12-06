import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';
import { HalalCheckIcon, PrayerTimeIcon, TasbihIcon } from '@/components/TabIcons';
import { useT } from '@/lib/i18n';
import { colors } from '@/lib/theme';

type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

// Seçili sekmede dolu, diğerlerinde çizgi ikon.
function icon(outline: IconName, filled: IconName = outline) {
  function TabIcon({ color, size, focused }: { color: unknown; size: number; focused: boolean }) {
    return <MaterialCommunityIcons name={focused ? filled : outline} color={color as string} size={size + 2} />;
  }
  return TabIcon;
}

function TasbihTab({ color, size, focused }: { color: unknown; size: number; focused: boolean }) {
  return <TasbihIcon color={color as string} size={size + 4} filled={focused} />;
}

function TimesTab({ color, size, focused }: { color: unknown; size: number; focused: boolean }) {
  return <PrayerTimeIcon color={color as string} size={size + 2} filled={focused} />;
}

function HalalTab({ size, focused }: { size: number; focused: boolean }) {
  return <HalalCheckIcon size={size} filled={focused} />;
}

export default function TabLayout() {
  const { t } = useT();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.tabs.times, tabBarIcon: TimesTab }} />
      <Tabs.Screen name="zikir" options={{ title: t.tabs.dhikr, tabBarIcon: TasbihTab }} />
      <Tabs.Screen name="helal" options={{ title: t.tabs.halal, tabBarIcon: HalalTab }} />
      <Tabs.Screen name="ayarlar" options={{ title: t.tabs.settings, tabBarIcon: icon('cog-outline', 'cog') }} />
    </Tabs>
  );
}
