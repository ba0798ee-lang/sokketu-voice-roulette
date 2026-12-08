import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { ResultOverlay } from '@/components/ResultOverlay';
import { Wheel, wheelColor } from '@/components/Wheel';
import { MIN_OPTIONS } from '@/lib/constants';
import { useFeedback } from '@/lib/feedback';
import { indexAtPointer, pickIndex, targetRotation } from '@/lib/spin';
import { useStore } from '@/lib/store';
import { useReduceMotion } from '@/lib/useReduceMotion';
import { theme } from '@/lib/theme';

/** 回転時間（仕様書 7章：約5.7秒。12/8 に1.5倍へ） */
const SPIN_MS = 5700;
/** 「視差効果を減らす」がオンのときは短く、少しだけ回す */
const SPIN_MS_REDUCED = 1200;

/** ルーレット：円盤＋「回す」→ 止まったら決定演出 */
export default function Spin() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { sets, draft, touchSet, recordResult, countDecision, recordSpin, recordDecided } = useStore();
  const recorded = useRef(false);
  const reduceMotion = useReduceMotion();
  const set = id ? sets.find((s) => s.id === id) : undefined;
  // 回している間に並び順が変わっても候補が変わらないよう、開いたときの候補で固定する
  const [options] = useState(() => (set ? set.options : draft));
  const title = set?.name ?? 'ルーレット';

  const { width } = useWindowDimensions();
  const size = Math.min(width - 40, 380);

  const [rotation] = useState(() => new Animated.Value(0));
  const current = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const { tick, win, startRoll, stopRoll } = useFeedback();

  // 針が候補の境目を越えるたびに「カチッ」
  const lastIndex = useRef(-1);
  const tickRef = useRef(tick);
  useEffect(() => {
    tickRef.current = tick;
  }, [tick]);
  useEffect(() => {
    const listener = rotation.addListener(({ value }) => {
      const idx = indexAtPointer(value, options.length);
      if (idx !== lastIndex.current) {
        if (lastIndex.current !== -1) tickRef.current();
        lastIndex.current = idx;
      }
    });
    return () => rotation.removeListener(listener);
  }, [rotation, options.length]);

  // 回している途中で画面を閉じたらドラムロールも止める
  const stopRollRef = useRef(stopRoll);
  useEffect(() => {
    stopRollRef.current = stopRoll;
  }, [stopRoll]);
  useEffect(() => () => stopRollRef.current(), []);

  const start = () => {
    if (spinning || options.length < MIN_OPTIONS) return;
    setResult(null);
    setSpinning(true);
    if (set) touchSet(set.id);
    // 画面を開いて最初に回したときだけ履歴に残す
    if (!recorded.current) {
      recorded.current = true;
      recordSpin(options);
    }
    startRoll();
    const target = pickIndex(options.length);
    const to = targetRotation(current.current, target, options.length, reduceMotion ? 1 : 7);
    Animated.timing(rotation, {
      toValue: to,
      duration: reduceMotion ? SPIN_MS_REDUCED : SPIN_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      current.current = to;
      setSpinning(false);
      setResult(options[target]);
      setBurstKey((k) => k + 1);
      stopRoll();
      win();
    });
  };

  if (options.length < MIN_OPTIONS) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>候補が足りません。もう一度入れてください。</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title, gestureEnabled: !spinning }} />
      {set?.lastResult && (
        <Text style={styles.last} numberOfLines={1}>
          前回は「{set.lastResult.option}」
        </Text>
      )}
      <View style={styles.wheelArea}>
        <Wheel options={options} rotation={rotation} size={size} />
      </View>
      <View style={styles.footer}>
        <Pressable
          onPress={start}
          disabled={spinning}
          style={({ pressed }) => [styles.spinButton, spinning && styles.disabled, pressed && styles.pressed]}
          accessibilityLabel="ルーレットを回す"
        >
          <Text style={styles.spinText}>{spinning ? '回っています…' : '回す'}</Text>
        </Pressable>
      </View>
      {result !== null && (
        <ResultOverlay
          // 選び直すたびに作り直して、問いかけ・長押しの状態を最初に戻す
          key={burstKey}
          result={result}
          reduceMotion={reduceMotion}
          color={wheelColor(Math.max(0, options.indexOf(result)))}
          others={options.filter((o) => o !== result)}
          burstKey={burstKey}
          onRechoose={(o) => {
            // 本命を選び直したら、その候補で改めて「決まり！」を出す
            setResult(o);
            setBurstKey((k) => k + 1);
            win();
          }}
          onAgain={() => {
            setResult(null);
            start();
          }}
          onDecide={async () => {
            if (set) await recordResult(set.id, result);
            await countDecision();
            await recordDecided(options, result);
            router.dismissTo('/');
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { fontSize: 16, fontWeight: '400', color: theme.subText, textAlign: 'center' },
  last: { textAlign: 'center', fontSize: 15, fontWeight: '400', color: theme.subText, marginTop: 12, paddingHorizontal: 16 },
  wheelArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 16, paddingBottom: 40 },
  spinButton: { backgroundColor: theme.accent, borderRadius: 999, paddingVertical: 22, alignItems: 'center' },
  spinText: { color: theme.accentText, fontSize: 22, fontWeight: '800', letterSpacing: 4 },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
});
