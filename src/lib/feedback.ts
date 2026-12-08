import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect } from 'react';
import { useStore } from './store';

/**
 * 音と振動（決定の演出 F-04 / 消音モード F-07）
 * 回っている間はドラムロール、止まったらシンバル（ハイハット）を「パーン」。
 * 境目を越えるたびの「カチッ」は振動だけ（音はドラムロールに任せる）。
 * 消音モードのときは音だけ止め、振動は残す。iPhone のマナーモード中も音は鳴らない
 */
export function useFeedback() {
  const { settings } = useStore();
  const rollPlayer = useAudioPlayer(require('../../assets/sounds/drumroll.wav'));
  const finishPlayer = useAudioPlayer(require('../../assets/sounds/finish.wav'));

  useEffect(() => {
    // playsInSilentMode: false = 本体のマナーモードを尊重する
    setAudioModeAsync({ playsInSilentMode: false }).catch(() => {});
  }, []);

  const tick = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
  }, []);

  const startRoll = useCallback(() => {
    if (settings.muted) return;
    rollPlayer.seekTo(0);
    rollPlayer.play();
  }, [settings.muted, rollPlayer]);

  const stopRoll = useCallback(() => {
    try {
      rollPlayer.pause();
    } catch {
      // 画面を閉じた後は何もしない
    }
  }, [rollPlayer]);

  const win = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (settings.muted) return;
    finishPlayer.seekTo(0);
    finishPlayer.play();
  }, [settings.muted, finishPlayer]);

  return { tick, win, startRoll, stopRoll };
}
