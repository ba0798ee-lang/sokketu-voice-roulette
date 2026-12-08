import * as Notifications from 'expo-notifications';
import type { Reminder } from './types';

/** 曜日の表示（1=日 … 7=土） */
export const WEEKDAY_LABELS = ['', '日', '月', '火', '水', '木', '金', '土'];

/** アプリを開いているときも通知を表示する */
export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** 許可を求める（お知らせをオンにしたときだけ呼ぶ）。許可されたら true */
export async function requestPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const r = await Notifications.requestPermissionsAsync();
  return r.granted || r.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

/** 時間帯に合わせた文面（お昼前はランチ、夕方以降は夕飯） */
export function reminderBody(hour: number): { title: string; body: string } {
  const meal = hour < 15 ? 'ランチ' : hour < 21 ? '夕飯' : 'ごはん';
  return { title: `今日の${meal}、3秒で決めませんか？`, body: '迷ったら SOKKETU。候補を言って回すだけ' };
}

/**
 * 予約を入れ直す（設定を変えたとき・起動時）
 * 選んだ曜日ごとに毎週の通知を1件ずつ（最大7件）。オフなら全部取り消す
 */
export async function rescheduleReminder(reminder: Reminder): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!reminder.enabled || reminder.weekdays.length === 0) return;
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  const content = reminderBody(reminder.hour);
  for (const weekday of reminder.weekdays) {
    await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour: reminder.hour,
        minute: reminder.minute,
      },
    });
  }
}
