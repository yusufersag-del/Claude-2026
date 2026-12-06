// Sekme ikonları: tesbih (zikirmatik), Sultanahmet tarzı saatli cami (vakitler), büyüteçte helal yazısı (helal sorgu).
// Seçili sekmede dolu, diğer durumda çizgi olarak çizilir.
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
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

/** Namaz vakitleri: Sultanahmet tarzı cami (büyük kubbe, yan yarım kubbeler, iki kalem minare), önünde saat. */
export function PrayerTimeIcon({ color, size = 24, filled = false }: Props) {
  const fill = filled ? color : 'none';
  const cut = colors.surface;
  const sw = 1.1;
  const minaret = (x: number) =>
    `M${x - 0.7} 21 V7.2 L${x} 2 L${x + 0.7} 7.2 V21 Z`;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Kalem minareler ve şerefeleri */}
      <Path d={minaret(2.6)} stroke={color} strokeWidth={sw} strokeLinejoin="round" fill={fill} />
      <Path d={minaret(21.4)} stroke={color} strokeWidth={sw} strokeLinejoin="round" fill={fill} />
      <Path d="M1.4 10.2 H3.8 M1.4 14 H3.8 M20.2 10.2 H22.6 M20.2 14 H22.6" stroke={color} strokeWidth={0.9} strokeLinecap="round" />
      {/* Gövde, yan yarım kubbeler ve ana kubbe */}
      <Path
        d="M5.4 21 V14.4 A2.3 2.3 0 0 1 8 13.2 V11.4 A4 4 0 0 1 16 11.4 V13.2 A2.3 2.3 0 0 1 18.6 14.4 V21 Z"
        stroke={color}
        strokeWidth={sw}
        strokeLinejoin="round"
        fill={fill}
      />
      <Path d="M12 7.4 V4.6" stroke={color} strokeWidth={1} strokeLinecap="round" />
      <Circle cx={12} cy={4} r={0.7} fill={color} />
      {/* Saat */}
      <Circle cx={12} cy={17.3} r={2.9} stroke={filled ? cut : color} strokeWidth={1.1} fill={filled ? color : cut} />
      <Path d="M12 15.6 V17.3 L13.2 18" stroke={filled ? cut : color} strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** Helal sorgu: büyüteç içinde Arapça "helal" damgası, sürekli vurgulu (altın daire içinde). */
export function HalalCheckIcon({ size = 24, filled = false }: { size?: number; filled?: boolean }) {
  const box = size + 14;
  const lens = size * 0.78;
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
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={10} cy={10} r={8} stroke={colors.bg} strokeWidth={1.8} fill="none" />
          <Path d="M15.9 15.9 L21.6 21.6" stroke={colors.bg} strokeWidth={2.6} strokeLinecap="round" />
        </Svg>
        {/* Mercek içindeki helal yazısı */}
        <View
          style={{
            position: 'absolute',
            left: (size * 10) / 24 - lens / 2,
            top: (size * 10) / 24 - lens / 2,
            width: lens,
            height: lens,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MaterialCommunityIcons name="food-halal" size={lens * 0.66} color={colors.bg} />
        </View>
      </View>
    </View>
  );
}
