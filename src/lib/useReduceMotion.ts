import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** iPhone の「視差効果を減らす」がオンか（セルフチェック G3） */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}
