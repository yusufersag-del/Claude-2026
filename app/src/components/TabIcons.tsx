// Sekme ikonları: tesbih (zikirmatik), hilalli saat (vakitler), büyüteçte onay (helal sorgu).
// Seçili sekmede dolu, diğer durumda çizgi olarak çizilir.
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/lib/theme';

type Props = { color: string; size?: number; filled?: boolean };

// Tesbih (kuka tesbih gibi): küçük tanelerden halka, uzun imame, ince ipte iki küçük tane ve damla şeklinde uç.
const CX = 12;
const CY = 6.5;
const RX = 6.2;
const RY = 5.6;
const BEAD = 1;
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
      {/* İpin halkadan imameye inen iki ucu ve imameden uca inen ince ip */}
      <Path d={`M${first.x} ${first.y} L12 12.6 L${last.x} ${last.y}`} stroke={color} strokeWidth={0.9} fill="none" />
      <Path d="M12 17.4 L12 21.4" stroke={color} strokeWidth={0.8} />
      {BEADS.map((b, i) => (
        <Circle key={i} cx={b.x} cy={b.y} r={BEAD} stroke={color} strokeWidth={0.9} fill={fill} />
      ))}
      {/* İmame: üstte geniş, aşağı doğru incelen uzun parça */}
      <Path
        d="M10.9 12.7 Q12 12.1 13.1 12.7 L12.6 17.4 Q12 17.7 11.4 17.4 Z"
        stroke={color}
        strokeWidth={1}
        strokeLinejoin="round"
        fill={fill}
      />
      {/* İpteki iki küçük tane */}
      <Circle cx={12} cy={18.7} r={0.8} stroke={color} strokeWidth={0.8} fill={fill} />
      <Circle cx={12} cy={20.4} r={0.8} stroke={color} strokeWidth={0.8} fill={fill} />
      {/* Damla şeklinde uç */}
      <Path
        d="M12 21.3 Q13.5 22.6 12.9 23.5 Q12 24.1 11.1 23.5 Q10.5 22.6 12 21.3 Z"
        stroke={color}
        strokeWidth={0.9}
        strokeLinejoin="round"
        fill={fill}
      />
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
