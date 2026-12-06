// Sekme ikonları: tesbih (zikirmatik), hilalli saat (vakitler), büyüteçte onay (helal sorgu).
// Seçili sekmede dolu, diğer durumda çizgi olarak çizilir.
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/lib/theme';

type Props = { color: string; size?: number; filled?: boolean };

const CX = 12;
const CY = 9;
const R = 6.6;
const BEAD = 1.55;

// Halkanın alt kısmında imame tanesine yer bırakılır (yaklaşık 60°'lik boşluk).
const BEADS = Array.from({ length: 11 }, (_, i) => {
  const rad = ((120 + i * 30) * Math.PI) / 180;
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) };
});

export function TasbihIcon({ color, size = 24, filled = false }: Props) {
  const fill = filled ? color : 'none';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={`M${BEADS[0].x} ${BEADS[0].y} L12 16.2 L${BEADS[10].x} ${BEADS[10].y}`} stroke={color} strokeWidth={1} fill="none" />
      {BEADS.map((b, i) => (
        <Circle key={i} cx={b.x} cy={b.y} r={BEAD} stroke={color} strokeWidth={1.2} fill={fill} />
      ))}
      <Path d="M12 15.6 C13.3 15.6 13.3 19.2 12 19.2 C10.7 19.2 10.7 15.6 12 15.6 Z" stroke={color} strokeWidth={1.2} fill={fill} />
      <Path d="M12 19.2 L10.4 23 M12 19.2 L12 23.4 M12 19.2 L13.6 23" stroke={color} strokeWidth={1.2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** Namaz vakitleri: saat ve sağ üstte hilal. */
export function PrayerTimeIcon({ color, size = 24, filled = false }: Props) {
  const hand = filled ? colors.surface : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={10} cy={14} r={7.6} stroke={color} strokeWidth={1.7} fill={filled ? color : 'none'} />
      <Path d="M10 9.8 V14 L12.9 16" stroke={hand} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M19.2 0.6 A4.6 4.6 0 1 0 23.8 8 A3.7 3.7 0 1 1 19.2 0.6 Z" fill={color} />
    </Svg>
  );
}

/** Helal sorgu: büyüteç içinde onay işareti, sürekli vurgulu (altın daire içinde). */
export function HalalCheckIcon({ size = 24, filled = false }: { size?: number; filled?: boolean }) {
  const box = size + 14;
  return (
    <View
      style={{
        width: box,
        height: box,
        borderRadius: box / 2,
        backgroundColor: colors.gold,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -12,
        borderWidth: 3,
        borderColor: filled ? colors.text : colors.surface,
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle cx={10} cy={10} r={6.8} stroke={colors.bg} strokeWidth={2} fill="none" />
        <Path d="M15 15 L21 21" stroke={colors.bg} strokeWidth={2.6} strokeLinecap="round" />
        <Path d="M7 10.2 L9.3 12.5 L13.3 8" stroke={colors.bg} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </View>
  );
}
