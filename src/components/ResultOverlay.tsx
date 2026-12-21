import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/lib/theme';
import { Confetti } from './Confetti';

/** 3個ずつの行に分ける。最後の行は空きで埋めて、どの行も同じ幅にそろえる */
function rowsOf3(items: string[]): (string | null)[][] {
  const rows: (string | null)[][] = [];
  for (let i = 0; i < items.length; i += 3) {
    const row: (string | null)[] = items.slice(i, i + 3);
    while (row.length < 3) row.push(null);
    rows.push(row);
  }
  return rows;
}

/** 長押しで決定するまでの時間（ミリ秒） */
const HOLD_MS = 900;
/** 「本当は別の選択肢の方が良かった？」を出すまでの間（ミリ秒） */
const ASK_DELAY_MS = 1200;

type Props = {
  result: string;
  /** 「視差効果を減らす」がオン：紙吹雪とはずむ動きを出さない */
  reduceMotion?: boolean;
  /** 円盤で止まったマスの色（結果の面に敷く） */
  color: string;
  /** 結果以外の候補（本命を選び直すときに出す） */
  others: string[];
  burstKey: number;
  onAgain: () => void;
  /** 「実はこっちが本命だった！」で選び直した */
  onRechoose: (option: string) => void;
  /** 長押しで「これに決定！」 */
  onDecide: () => void;
};

/**
 * 決まった！の全画面表示（F-04）
 * - 本音センサー（F-10）：少し遅れて「本当は別の選択肢の方が良かった？」と聞き、本命を選び直せる
 * - 小さな約束（F-11）：「これに決定！」は長押しで決定（自分で決めた感覚を残す）
 */
export function ResultOverlay({ result, reduceMotion = false, color, others, burstKey, onAgain, onRechoose, onDecide }: Props) {
  const [scale] = useState(() => new Animated.Value(0.3));
  const [fade] = useState(() => new Animated.Value(0));
  const [hold] = useState(() => new Animated.Value(0));
  const [asking, setAsking] = useState(false);
  const decided = useRef(false);

  useEffect(() => {
    scale.setValue(reduceMotion ? 1 : 0.3);
    fade.setValue(0);
    hold.setValue(0);
    decided.current = false;
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => setAsking(true), ASK_DELAY_MS);
    return () => clearTimeout(t);
  }, [burstKey, scale, fade, hold, reduceMotion]);

  const startHold = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.timing(hold, { toValue: 1, duration: HOLD_MS, easing: Easing.linear, useNativeDriver: false }).start(
      ({ finished }) => {
        if (!finished || decided.current) return;
        decided.current = true;
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        onDecide();
      },
    );
  };
  const cancelHold = () => {
    if (decided.current) return;
    Animated.timing(hold, { toValue: 0, duration: 150, useNativeDriver: false }).start();
  };
  const fillWidth = hold.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Animated.View style={[styles.backdrop, { opacity: fade }]} accessibilityViewIsModal>
      {!reduceMotion && <Confetti burstKey={burstKey} />}
      <Animated.View style={[styles.card, { backgroundColor: color, transform: [{ scale }] }, others.length > 6 && styles.cardCompact]}>
        <Text style={styles.caption}>決まり！</Text>
        <Text style={styles.result} numberOfLines={2} adjustsFontSizeToFit accessibilityLiveRegion="assertive">
          {result}
        </Text>
      </Animated.View>

      <View style={styles.askArea}>
        {asking && others.length > 0 && (
          <View style={styles.pickBox}>
            <Text style={styles.ask}>本当は別の選択肢の方が良かった？</Text>
            <Text style={styles.askLink}>実はこっちが本命だった！</Text>
            {/* 候補は横並び。1行3個まで、多いときは下の行に増やす */}
            {rowsOf3(others).map((row, r) => (
              <View key={r} style={styles.pickRow}>
                {row.map((o, i) =>
                  o === null ? (
                    <View key={`empty-${i}`} style={styles.pickCell} />
                  ) : (
                    <Pressable
                      key={o}
                      onPress={() => onRechoose(o)}
                      style={({ pressed }) => [styles.pickCell, styles.pickChip, pressed && styles.pressed]}
                      accessibilityRole="button"
                      accessibilityLabel={`${o}に選び直す`}
                    >
                      <Text style={styles.pickChipText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
                        {o}
                      </Text>
                    </Pressable>
                  ),
                )}
              </View>
            ))}
          </View>
        )}
      </View>

      <Pressable
        onPressIn={startHold}
        onPressOut={cancelHold}
        style={styles.decide}
        accessibilityRole="button"
        accessibilityLabel={`${result}に決定。長押しで決定`}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => onDecide()}
      >
        <Animated.View style={[styles.decideFill, { width: fillWidth }]} />
        <Text style={styles.decideText}>長押しで「これに決定！」</Text>
      </Pressable>
      <Pressable onPress={onAgain} hitSlop={10} style={styles.againWrap}>
        <Text style={styles.againText}>もう一回まわす</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255,255,255,0.97)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    borderRadius: 32,
    paddingVertical: 48,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  // 選び直しの候補が3行になるときは、小さい画面でも収まるよう上下の余白を詰める
  cardCompact: { paddingVertical: 28 },
  caption: { fontSize: 15, fontWeight: '600', color: theme.text, opacity: 0.7, marginBottom: 6 },
  result: { fontSize: 60, fontWeight: '800', color: theme.text, textAlign: 'center', lineHeight: 72 },
  askArea: { minHeight: 64, width: '100%', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  ask: { fontSize: 14, fontWeight: '400', color: theme.subText, textAlign: 'center' },
  askLink: { fontSize: 15, fontWeight: '600', color: theme.accent, textAlign: 'center', marginTop: 2, marginBottom: 2 },
  pickBox: { width: '100%' },
  pickRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  pickCell: { flex: 1, minHeight: 44 },
  pickChip: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.accent,
    backgroundColor: theme.card,
  },
  pickChipText: { fontSize: 16, fontWeight: '600', color: theme.accent },
  decide: {
    width: '100%',
    marginTop: 16,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#F7B5A2',
    paddingVertical: 20,
    alignItems: 'center',
  },
  decideFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: theme.accent },
  decideText: { fontSize: 18, fontWeight: '800', color: theme.accentText },
  againWrap: { marginTop: 16, padding: 6 },
  againText: { fontSize: 15, fontWeight: '600', color: theme.subText },
  pressed: { opacity: 0.7 },
});
