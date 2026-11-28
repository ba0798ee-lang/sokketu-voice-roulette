import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect } from 'react';
import { useStore } from './store';

/**
 * 音と振動（決定の演出 F-04 / 消音モード F-07）
 * 消音モードのときは音だけ止め、振動は残す。iPhone のマナーモード中も音は鳴らない
 */
export function useFeedback() {
  const { settings } = useStore();
  const tickPlayer = useAudioPlayer(require('../../assets/sounds/tick.wav'));
  const winPlayer = useAudioPlayer(require('../../assets/sounds/win.wav'));

  useEffect(() => {
    // playsInSilentMode: false = 本体のマナーモードを尊重する
    setAudioModeAsync({ playsInSilentMode: false }).catch(() => {});
  }, []);

  const tick = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    if (settings.muted) return;
    tickPlayer.seekTo(0);
    tickPlayer.play();
  }, [settings.muted, tickPlayer]);

  const win = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (settings.muted) return;
    winPlayer.seekTo(0);
    winPlayer.play();
  }, [settings.muted, winPlayer]);

  return { tick, win };
}
