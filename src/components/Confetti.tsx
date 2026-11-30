import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { WHEEL_COLORS } from '@/lib/theme';

/** 0〜1 の疑似乱数（同じ seed なら同じ値。描画中に Math.random を使わないため） */
function seeded(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

type Props = {
  /** 変わるたびに1回はじける（0 のときは何も出さない） */
  burstKey: number;
  /** 紙吹雪の数 */
  count?: number;
  /** 飛ぶ距離の最大（px） */
  spread?: number;
  /** はじけている時間（ミリ秒） */
  duration?: number;
};

/**
 * 達成の演出（紙吹雪）。ほかの Nudge Lab. のアプリでも使い回せるよう、色以外は props で調整する
 * 元は「こうかん」の Confetti。大きくはじけるよう count / spread / duration を足した
 */
export function Confetti({ burstKey, count = 60, spread = 320, duration = 1600 }: Props) {
  const [t] = useState(() => new Animated.Value(0));

  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n: number) => seeded(burstKey * 97 + i * 13 + n);
        const angle = (Math.PI * 2 * i) / count + r(1) * 0.5;
        const dist = spread * (0.35 + r(2) * 0.65);
        return {
          color: WHEEL_COLORS[i % WHEEL_COLORS.length],
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist,
          rotate: `${Math.round(r(3) * 1080 - 540)}deg`,
          w: 7 + r(4) * 6,
        };
      }),
    [burstKey, count, spread],
  );

  useEffect(() => {
    if (burstKey === 0) return;
    t.setValue(0);
    Animated.timing(t, { toValue: 1, duration, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [burstKey, duration, t]);

  if (burstKey === 0) return null;

  return (
    <View pointerEvents="none" style={styles.layer}>
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.piece,
            {
              width: p.w,
              height: p.w * 1.6,
              backgroundColor: p.color,
              opacity: t.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] }) },
                { translateY: t.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, p.dy * 0.9, p.dy + 80] }) },
                { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', p.rotate] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  piece: { position: 'absolute', borderRadius: 2 },
});
