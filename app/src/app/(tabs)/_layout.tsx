import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useT } from '@/lib/i18n';
import { colors } from '@/lib/theme';

type IconName = keyof typeof Ionicons.glyphMap;

function icon(name: IconName) {
  function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  }
  return TabIcon;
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
      <Tabs.Screen name="index" options={{ title: t.tabs.times, tabBarIcon: icon('time-outline') }} />
      <Tabs.Screen name="zikir" options={{ title: t.tabs.dhikr, tabBarIcon: icon('ellipse-outline') }} />
      <Tabs.Screen name="helal" options={{ title: t.tabs.halal, tabBarIcon: icon('scan-outline') }} />
      <Tabs.Screen name="ayarlar" options={{ title: t.tabs.settings, tabBarIcon: icon('settings-outline') }} />
    </Tabs>
  );
}
