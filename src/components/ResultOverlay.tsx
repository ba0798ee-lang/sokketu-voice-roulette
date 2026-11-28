import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/lib/theme';
import { Confetti } from './Confetti';

type Props = {
  result: string;
  burstKey: number;
  onAgain: () => void;
  onDecide: () => void;
};

/** 決まった！の全画面表示（F-04）。結果がポンと大きく出て、紙吹雪がはじける */
export function ResultOverlay({ result, burstKey, onAgain, onDecide }: Props) {
  const [scale] = useState(() => new Animated.Value(0.3));
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    scale.setValue(0.3);
    fade.setValue(0);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
  }, [burstKey, scale, fade]);

  return (
    <Animated.View style={[styles.backdrop, { opacity: fade }]} accessibilityViewIsModal>
      <Confetti burstKey={burstKey} />
      <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
        <Text style={styles.caption}>決まり！</Text>
        <Text style={styles.result} numberOfLines={2} adjustsFontSizeToFit accessibilityLiveRegion="assertive">
          {result}
        </Text>
      </Animated.View>
      <View style={styles.buttons}>
        <Pressable onPress={onAgain} style={({ pressed }) => [styles.again, pressed && styles.pressed]}>
          <Text style={styles.againText}>もう一回</Text>
        </Pressable>
        <Pressable onPress={onDecide} style={({ pressed }) => [styles.decide, pressed && styles.pressed]}>
          <Text style={styles.decideText}>これに決定</Text>
        </Pressable>
      </View>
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
  buttons: { flexDirection: 'row', gap: 12, marginTop: 32, width: '100%' },
  again: {
    flex: 1,
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: theme.accent,
    alignItems: 'center',
    backgroundColor: theme.card,
  },
  againText: { fontSize: 17, fontWeight: '800', color: theme.accent },
  decide: { flex: 1, paddingVertical: 18, borderRadius: 16, alignItems: 'center', backgroundColor: theme.accent },
  decideText: { fontSize: 17, fontWeight: '800', color: theme.accentText },
  pressed: { opacity: 0.7 },
});
