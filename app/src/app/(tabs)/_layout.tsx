import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Tabs } from 'expo-router';
import { TasbihIcon } from '@/components/TasbihIcon';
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
      <Tabs.Screen name="index" options={{ title: t.tabs.times, tabBarIcon: icon('mosque-outline', 'mosque') }} />
      <Tabs.Screen name="zikir" options={{ title: t.tabs.dhikr, tabBarIcon: TasbihTab }} />
      <Tabs.Screen name="helal" options={{ title: t.tabs.halal, tabBarIcon: icon('food-halal') }} />
      <Tabs.Screen name="ayarlar" options={{ title: t.tabs.settings, tabBarIcon: icon('cog-outline', 'cog') }} />
    </Tabs>
  );
}
