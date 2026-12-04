// Helal sonucunun renk ve simgesi: tüm ekranlarda aynı görünüm.
import Ionicons from '@expo/vector-icons/Ionicons';
import { View } from 'react-native';
import type { Verdict } from '@/lib/halalEngine';
import { colors } from '@/lib/theme';

export const VERDICT_COLOR: Record<Verdict, string> = {
  helal: colors.halal,
  supheli: colors.doubtful,
  haram: colors.haram,
  unknown: colors.textMuted,
};

export const VERDICT_ICON: Record<Verdict, keyof typeof Ionicons.glyphMap> = {
  helal: 'checkmark-circle',
  supheli: 'alert-circle',
  haram: 'close-circle',
  unknown: 'help-circle',
};

export function VerdictDot({ verdict, size = 12 }: { verdict: Verdict; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: VERDICT_COLOR[verdict] }} />;
}
