// Tesbih ikonu: halka şeklinde dizilmiş taneler, altta imame tanesi ve püskül.
// Seçili sekmede taneler dolu, diğer durumda çizgi olarak çizilir.
import Svg, { Circle, Path } from 'react-native-svg';

const CX = 12;
const CY = 9;
const R = 6.6;
const BEAD = 1.55;

// Halkanın alt kısmında imame tanesine yer bırakılır (yaklaşık 60°'lik boşluk).
const BEADS = Array.from({ length: 11 }, (_, i) => {
  const deg = 120 + i * 30;
  const rad = (deg * Math.PI) / 180;
  return { x: CX + R * Math.cos(rad), y: CY + R * Math.sin(rad) };
});

export function TasbihIcon({ color, size = 24, filled = false }: { color: string; size?: number; filled?: boolean }) {
  const fill = filled ? color : 'none';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* İpin halkadan imameye inen iki ucu */}
      <Path d={`M${BEADS[0].x} ${BEADS[0].y} L12 16.2 L${BEADS[10].x} ${BEADS[10].y}`} stroke={color} strokeWidth={1} fill="none" />
      {BEADS.map((b, i) => (
        <Circle key={i} cx={b.x} cy={b.y} r={BEAD} stroke={color} strokeWidth={1.2} fill={fill} />
      ))}
      {/* İmame (uzun tane) */}
      <Path d="M12 15.6 C13.3 15.6 13.3 19.2 12 19.2 C10.7 19.2 10.7 15.6 12 15.6 Z" stroke={color} strokeWidth={1.2} fill={fill} />
      {/* Püskül */}
      <Path d="M12 19.2 L10.4 23 M12 19.2 L12 23.4 M12 19.2 L13.6 23" stroke={color} strokeWidth={1.2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
