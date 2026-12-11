import * as Haptics from 'expo-haptics';
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/useReduceMotion';

const NUM_H = 50;
const SPARK_COLORS = [theme.accent, '#FFC183', '#F6E49A', '#FF8D75'];
const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 + (i % 2 ? 0.25 : 0);
  return {
    dx: Math.cos(angle),
    dy: Math.sin(angle),
    dist: i % 2 ? 46 : 62,
    size: i % 3 === 0 ? 20 : 14,
    color: SPARK_COLORS[i % SPARK_COLORS.length],
  };
});

type Props = { value: number };

/**
 * ホームの「これまでに N 回 即決しました」。
 * 決定してホームに戻ってきたときだけ、数字が下から繰り上がり、キラキラがはじける（増えたことを目で伝える）。
 * 視差効果を減らす設定のときは動かさず数字だけ変える。0 のときは何も出さない（ホームが空の案内を出す）
 */
export function DecidedCounter({ value }: Props) {
  const focused = useIsFocused();
  const reduceMotion = useReduceMotion();
  const seen = useRef(value);
  const [anim, setAnim] = useState<{ from: number; key: number } | null>(null);
  const [slide] = useState(() => new Animated.Value(1));
  const [pop] = useState(() => new Animated.Value(1));
  const [spark] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!focused) return;
    if (value <= seen.current) {
      seen.current = value;
      return;
    }
    const from = seen.current;
    seen.current = value;
    if (reduceMotion) return;
    // 画面が戻りきってから始める
    const id = setTimeout(() => {
      setAnim({ from, key: Date.now() });
      slide.setValue(0);
      spark.setValue(0);
      pop.setValue(1);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      Animated.parallel([
        Animated.timing(slide, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(pop, { toValue: 1.35, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.spring(pop, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
        ]),
        Animated.timing(spark, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]).start(() => setAnim(null));
    }, 380);
    return () => clearTimeout(id);
  }, [focused, value, reduceMotion, slide, pop, spark]);

  if (value <= 0) return null;

  const outY = slide.interpolate({ inputRange: [0, 1], outputRange: [0, -NUM_H] });
  const inY = slide.interpolate({ inputRange: [0, 1], outputRange: [NUM_H, 0] });

  return (
    <View style={styles.row} accessible accessibilityLabel={`これまでに${value}回 即決しました`}>
      <Text style={styles.label}>これまでに </Text>
      <View style={styles.numWrap}>
        {anim &&
          SPARKS.map((s, i) => (
            <Animated.Text
              key={`${anim.key}-${i}`}
              style={[
                styles.spark,
                {
                  color: s.color,
                  fontSize: s.size,
                  opacity: spark.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    { translateX: spark.interpolate({ inputRange: [0, 1], outputRange: [0, s.dx * s.dist] }) },
                    { translateY: spark.interpolate({ inputRange: [0, 1], outputRange: [0, s.dy * s.dist] }) },
                    { scale: spark.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.2, 1.2, 0.4] }) },
                    { rotate: spark.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${i % 2 ? 90 : -90}deg`] }) },
                  ],
                },
              ]}
            >
              ✦
            </Animated.Text>
          ))}
        <Animated.View style={[styles.numClip, { transform: [{ scale: pop }] }]}>
          {anim ? (
            <>
              <Animated.Text style={[styles.num, styles.numAbs, { transform: [{ translateY: outY }] }]}>{anim.from}</Animated.Text>
              <Animated.Text style={[styles.num, { transform: [{ translateY: inY }] }]}>{value}</Animated.Text>
            </>
          ) : (
            <Text style={styles.num}>{value}</Text>
          )}
        </Animated.View>
        {anim && (
          <Animated.Text
            style={[
              styles.plus,
              {
                opacity: spark.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
                transform: [{ translateY: spark.interpolate({ inputRange: [0, 1], outputRange: [0, -28] }) }],
              },
            ]}
          >
            +{value - anim.from}
          </Animated.Text>
        )}
      </View>
      <Text style={styles.label}> 回 即決しました</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 8 },
  label: { fontSize: 17, fontWeight: '600', color: theme.text, paddingBottom: 6 },
  numWrap: { alignItems: 'center', justifyContent: 'center' },
  numClip: { height: NUM_H, overflow: 'hidden', justifyContent: 'flex-end', alignItems: 'center' },
  num: { fontSize: 40, lineHeight: NUM_H, fontWeight: '800', color: theme.accent },
  numAbs: { position: 'absolute', bottom: 0 },
  spark: { position: 'absolute' },
  plus: { position: 'absolute', top: -14, right: -22, fontSize: 14, fontWeight: '800', color: theme.accent },
});
