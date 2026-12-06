// Sekme ikonları: tesbih (zikirmatik), hilalli saat (vakitler), büyüteçte onay (helal sorgu).
// Seçili sekmede dolu, diğer durumda çizgi olarak çizilir.
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/lib/theme';

type Props = { color: string; size?: number; filled?: boolean };

// Tesbih: damla şeklinde, altta birleşen tane halkası; altında iki iri tane ve bağlı püskül.
// Taneler damla eğrisi üzerine eşit aralıklarla dizilir.
const BEADS = (() => {
  const pt = (t: number) => ({ x: 12 + 8.4 * Math.sin(t) * Math.sin(t / 2), y: 6.9 + 5.7 * Math.cos(t) });
  const from = 0.42;
  const to = 2 * Math.PI - 0.42;
  const samples = Array.from({ length: 401 }, (_, i) => pt(from + ((to - from) * i) / 400));
  const lens = [0];
  for (let i = 1; i < samples.length; i++) {
    lens.push(lens[i - 1] + Math.hypot(samples[i].x - samples[i - 1].x, samples[i].y - samples[i - 1].y));
  }
  const total = lens[lens.length - 1];
  const n = 19;
  return Array.from({ length: n }, (_, k) => {
    const target = (total * k) / (n - 1);
    const i = lens.findIndex((l) => l >= target);
    return samples[Math.max(0, i)];
  });
})();

export function TasbihIcon({ color, size = 24, filled = false }: Props) {
  const fill = filled ? color : 'none';
  const first = BEADS[0];
  const last = BEADS[BEADS.length - 1];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Halkanın iki ucu altta birleşir */}
      <Path d={`M${first.x} ${first.y} L12 12.7 L${last.x} ${last.y}`} stroke={color} strokeWidth={0.9} fill="none" />
      {BEADS.map((b, i) => (
        <Circle key={i} cx={b.x} cy={b.y} r={0.95} stroke={color} strokeWidth={0.9} fill={fill} />
      ))}
      {/* İki iri tane */}
      <Circle cx={12} cy={13.9} r={1.25} stroke={color} strokeWidth={0.9} fill={fill} />
      <Circle cx={12} cy={16.5} r={1.25} stroke={color} strokeWidth={0.9} fill={fill} />
      {/* Bağlı püskül: dar baş, bağ, aşağıda genişleyen saçaklar */}
      <Path
        d="M11 17.9 Q12 17.5 13 17.9 L13.1 19.6 L15 23.6 Q12 24.3 9 23.6 L10.9 19.6 Z"
        stroke={color}
        strokeWidth={0.9}
        strokeLinejoin="round"
        fill={fill}
      />
      <Path d="M10.8 19.5 L13.2 19.5" stroke={filled ? colors.surface : color} strokeWidth={0.8} />
      {!filled && <Path d="M11.6 19.8 L11 23.8 M12.4 19.8 L13 23.8" stroke={color} strokeWidth={0.6} strokeLinecap="round" />}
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
