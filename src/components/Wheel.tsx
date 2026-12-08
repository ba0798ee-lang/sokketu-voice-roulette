import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';
import { WHEEL_LABEL_LENGTH } from '@/lib/constants';
import { font, theme, WHEEL_COLORS } from '@/lib/theme';

type Props = {
  options: string[];
  /** 時計回りの回転量（度） */
  rotation: Animated.Value;
  size: number;
};

/** i 番の候補の色（結果画面でも同じ色を使う） */
export function wheelColor(i: number): string {
  return WHEEL_COLORS[i % WHEEL_COLORS.length];
}

/** 上から時計回りの角度 deg の、半径 r の点 */
function point(c: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: c + r * Math.sin(rad), y: c - r * Math.cos(rad) };
}

function label(s: string): string {
  return s.length > WHEEL_LABEL_LENGTH ? `${s.slice(0, WHEEL_LABEL_LENGTH)}…` : s;
}

/** 円盤（候補 i は上から時計回りに [i*seg, (i+1)*seg) を占める）＋ 上の針 */
export function Wheel({ options, rotation, size }: Props) {
  const c = size / 2;
  const r = c - 4;
  const n = options.length;
  const seg = 360 / n;
  const fontSize = n <= 4 ? 20 : n <= 7 ? 17 : 15;
  // 候補は最大10個・色も10色なので、隣同士が同じ色になることはない
  const color = wheelColor;

  const spin = rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'], extrapolate: 'extend' });

  return (
    <View style={{ width: size, height: size + 24 }}>
      <Animated.View style={{ position: 'absolute', top: 24, width: size, height: size, transform: [{ rotate: spin }] }}>
        <Svg width={size} height={size}>
          {options.map((opt, i) => {
            const a0 = i * seg;
            const a1 = (i + 1) * seg;
            const p0 = point(c, r, a0);
            const p1 = point(c, r, a1);
            const large = seg > 180 ? 1 : 0;
            const d = `M ${c} ${c} L ${p0.x} ${p0.y} A ${r} ${r} 0 ${large} 1 ${p1.x} ${p1.y} Z`;
            const mid = a0 + seg / 2;
            return (
              <G key={i}>
                <Path d={d} fill={color(i)} stroke={theme.background} strokeWidth={3} />
                {/* 文字は中心から外に向かって読む向きに置く */}
                <SvgText
                  x={c + r * 0.58}
                  y={c + fontSize * 0.35}
                  fontSize={fontSize}
                  fontFamily={font.bold}
                  fill={theme.text}
                  textAnchor="middle"
                  transform={`rotate(${mid - 90} ${c} ${c})`}
                >
                  {label(opt)}
                </SvgText>
              </G>
            );
          })}
          <Circle cx={c} cy={c} r={r * 0.11} fill={theme.text} />
        </Svg>
      </Animated.View>
      {/* 針（回らない） */}
      <View style={styles.pointerWrap} pointerEvents="none">
        <View style={styles.pointer} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pointerWrap: { position: 'absolute', top: 6, left: 0, right: 0, alignItems: 'center' },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 16,
    borderRightWidth: 16,
    borderTopWidth: 34,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: theme.text,
  },
});
