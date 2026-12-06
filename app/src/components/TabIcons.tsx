// Sekme ikonları: tesbih (zikirmatik), saatli cami (vakitler), büyüteçte onay (helal sorgu).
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

/** Namaz vakitleri: kubbeli cami ve minare, sağ altta saat. */
export function PrayerTimeIcon({ color, size = 24, filled = false }: Props) {
  const fill = filled ? color : 'none';
  const cut = colors.surface;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Minare */}
      <Path d="M1.7 21 V8.2 L2.85 5.2 L4 8.2 V21 Z" stroke={color} strokeWidth={1.2} strokeLinejoin="round" fill={fill} />
      {/* Gövde ve kubbe */}
      <Path
        d="M5.6 21 V12.4 H6.4 A4.8 4.8 0 0 1 16 12.4 H16.6 V21 Z"
        stroke={color}
        strokeWidth={1.2}
        strokeLinejoin="round"
        fill={fill}
      />
      <Path d="M11.2 7.6 V4.6" stroke={color} strokeWidth={1.1} strokeLinecap="round" />
      <Circle cx={11.2} cy={3.9} r={0.8} fill={color} />
      {/* Kapı */}
      <Path d="M9.6 21 V17.6 A1.6 1.6 0 0 1 12.8 17.6 V21" stroke={filled ? cut : color} strokeWidth={1.1} fill="none" />
      {/* Saat */}
      <Circle cx={18.2} cy={17.6} r={5} stroke={filled ? cut : color} strokeWidth={filled ? 1.6 : 1.3} fill={filled ? color : cut} />
      <Path
        d="M18.2 14.9 V17.6 L20 18.7"
        stroke={filled ? cut : color}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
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
