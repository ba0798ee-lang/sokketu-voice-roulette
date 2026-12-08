import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/lib/theme';
import { Confetti } from './Confetti';

/** 長押しで決定するまでの時間（ミリ秒） */
const HOLD_MS = 900;
/** 「本当は別のがよかった？」を出すまでの間（ミリ秒） */
const ASK_DELAY_MS = 1200;

type Props = {
  result: string;
  /** 結果以外の候補（本命を選び直すときに出す） */
  others: string[];
  burstKey: number;
  onAgain: () => void;
  /** 「実はこっちが本命だった！」で選び直した */
  onRechoose: (option: string) => void;
  /** 長押しで「これでいく！」 */
  onDecide: () => void;
};

/**
 * 決まった！の全画面表示（F-04）
 * - 本音センサー（F-10）：少し遅れて「本当は別のがよかった？」と聞き、本命を選び直せる
 * - 小さな約束（F-11）：「これでいく！」は長押しで決定（自分で決めた感覚を残す）
 */
export function ResultOverlay({ result, others, burstKey, onAgain, onRechoose, onDecide }: Props) {
  const [scale] = useState(() => new Animated.Value(0.3));
  const [fade] = useState(() => new Animated.Value(0));
  const [hold] = useState(() => new Animated.Value(0));
  const [asking, setAsking] = useState(false);
  const [picking, setPicking] = useState(false);
  const decided = useRef(false);

  useEffect(() => {
    scale.setValue(0.3);
    fade.setValue(0);
    hold.setValue(0);
    decided.current = false;
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
    const t = setTimeout(() => setAsking(true), ASK_DELAY_MS);
    return () => clearTimeout(t);
  }, [burstKey, scale, fade, hold]);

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
      <Confetti burstKey={burstKey} />
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <Text style={styles.caption}>決まり！</Text>
        <Text style={styles.result} numberOfLines={2} adjustsFontSizeToFit accessibilityLiveRegion="assertive">
          {result}
        </Text>
      </Animated.View>

      <View style={styles.askArea}>
        {asking && !picking && others.length > 0 && (
          <Pressable onPress={() => setPicking(true)} hitSlop={8}>
            <Text style={styles.ask}>本当は別のがよかった？</Text>
            <Text style={styles.askLink}>実はこっちが本命だった！（選び直す）</Text>
          </Pressable>
        )}
        {picking && (
          <View style={styles.pickBox}>
            <Text style={styles.pickTitle}>ガッカリしたなら、それが本音。本命はどれ？</Text>
            <ScrollView style={styles.pickList} contentContainerStyle={styles.pickListInner}>
              {others.map((o) => (
                <Pressable
                  key={o}
                  onPress={() => onRechoose(o)}
                  style={({ pressed }) => [styles.pickChip, pressed && styles.pressed]}
                >
                  <Text style={styles.pickChipText}>{o}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      <Pressable
        onPressIn={startHold}
        onPressOut={cancelHold}
        style={styles.decide}
        accessibilityRole="button"
        accessibilityLabel={`${result}でいく。長押しで決定`}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={() => onDecide()}
      >
        <Animated.View style={[styles.decideFill, { width: fillWidth }]} />
        <Text style={styles.decideText}>長押しで「これでいく！」</Text>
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
    backgroundColor: 'rgba(255,251,244,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    backgroundColor: theme.card,
    borderRadius: 28,
    paddingVertical: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  caption: { fontSize: 18, fontWeight: '800', color: theme.accent, marginBottom: 8 },
  result: { fontSize: 52, fontWeight: '900', color: theme.text, textAlign: 'center' },
  askArea: { minHeight: 64, width: '100%', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  ask: { fontSize: 14, color: theme.subText, textAlign: 'center' },
  askLink: { fontSize: 15, color: theme.accent, fontWeight: '700', textAlign: 'center', marginTop: 4 },
  pickBox: { width: '100%' },
  pickTitle: { fontSize: 14, color: theme.subText, textAlign: 'center', marginBottom: 8 },
  pickList: { maxHeight: 150 },
  pickListInner: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  pickChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: theme.accent,
    backgroundColor: theme.card,
  },
  pickChipText: { fontSize: 16, fontWeight: '700', color: theme.accent },
  decide: {
    width: '100%',
    marginTop: 16,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#FFB9A8',
    paddingVertical: 20,
    alignItems: 'center',
  },
  decideFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: theme.accent },
  decideText: { fontSize: 18, fontWeight: '900', color: theme.accentText },
  againWrap: { marginTop: 16, padding: 6 },
  againText: { fontSize: 15, fontWeight: '700', color: theme.subText },
  pressed: { opacity: 0.7 },
});
