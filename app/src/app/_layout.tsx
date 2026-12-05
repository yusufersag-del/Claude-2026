import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DhikrProvider } from '@/lib/dhikr';
import { useT } from '@/lib/i18n';
import { SettingsProvider } from '@/lib/settings';
import { colors } from '@/lib/theme';
import { useNotificationScheduler } from '@/lib/useNotificationScheduler';

function AppStack() {
  const { t } = useT();
  useNotificationScheduler();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        contentStyle: { backgroundColor: colors.bg },
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="konum" options={{ title: t.location.title, presentation: 'modal' }} />
      <Stack.Screen name="kible" options={{ title: t.qibla.title }} />
      <Stack.Screen name="tara" options={{ title: t.halal.scan, presentation: 'modal' }} />
      <Stack.Screen name="semboller" options={{ title: t.halal.guide.title }} />
      <Stack.Screen name="fotolar" options={{ title: t.halal.photos.title }} />
      <Stack.Screen name="urun" options={{ title: t.halal.resultTitle }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <DhikrProvider>
          <StatusBar style="light" />
          <AppStack />
        </DhikrProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
