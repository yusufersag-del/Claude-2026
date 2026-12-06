// Sekme ikonları: tesbih (zikirmatik), hilalli saat (vakitler), büyüteçte onay (helal sorgu).
// Seçili sekmede dolu, diğer durumda çizgi olarak çizilir.
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/lib/theme';

type Props = { color: string; size?: number; filled?: boolean };

// Tesbih: küçük tanelerden oluşan halka, altta uzun imame ve geniş püskül (gerçek tesbih gibi).
const CX = 12;
const CY = 7.6;
const RX = 6.6;
const RY = 6.2;
const BEAD = 1.05;
const BEADS = Array.from({ length: 17 }, (_, i) => {
  const rad = ((112 + i * 19.75) * Math.PI) / 180;
  return { x: CX + RX * Math.cos(rad), y: CY + RY * Math.sin(rad) };
});

export function TasbihIcon({ color, size = 24, filled = false }: Props) {
  const fill = filled ? color : 'none';
  const first = BEADS[0];
  const last = BEADS[BEADS.length - 1];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* İpin halkadan imameye inen iki ucu */}
      <Path d={`M${first.x} ${first.y} L12 14.4 L${last.x} ${last.y}`} stroke={color} strokeWidth={0.9} fill="none" />
      {BEADS.map((b, i) => (
        <Circle key={i} cx={b.x} cy={b.y} r={BEAD} stroke={color} strokeWidth={0.9} fill={fill} />
      ))}
      {/* İmame: üstü dar, altı geniş uzun tane */}
      <Path
        d="M11.35 14.2 Q12 13.7 12.65 14.2 L13.25 18 Q12 18.6 10.75 18 Z"
        stroke={color}
        strokeWidth={1}
        strokeLinejoin="round"
        fill={fill}
      />
      {/* Püskül */}
      <Path d="M12 18.4 L9.2 23.4 Q12 24.3 14.8 23.4 Z" stroke={color} strokeWidth={1} strokeLinejoin="round" fill={fill} />
      {!filled && (
        <Path d="M12 18.6 L11 23.6 M12 18.6 L13 23.6" stroke={color} strokeWidth={0.7} strokeLinecap="round" />
      )}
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
