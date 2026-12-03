import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DhikrProvider } from '@/lib/dhikr';
import { SettingsProvider } from '@/lib/settings';
import { colors } from '@/lib/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <DhikrProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.text,
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="konum" options={{ title: 'Konum seç', presentation: 'modal' }} />
          </Stack>
        </DhikrProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
