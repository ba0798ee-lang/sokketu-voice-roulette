import DateTimePicker from '@react-native-community/datetimepicker';
import Constants from 'expo-constants';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { requestPermission, WEEKDAY_LABELS } from '@/lib/notifications';
import { useStore } from '@/lib/store';
import { theme } from '@/lib/theme';

/** 月〜日の順で並べる（1=日 … 7=土） */
const WEEK_ORDER = [2, 3, 4, 5, 6, 7, 1];

/** 設定：迷う時間のお知らせ（F-12）、消音モード（F-07）、アプリ情報 */
export default function Settings() {
  const { settings, updateSettings } = useStore();
  const r = settings.reminder;
  const setReminder = (patch: Partial<typeof r>) => updateSettings({ ...settings, reminder: { ...r, ...patch } });

  const toggleReminder = async (on: boolean) => {
    if (!on) return setReminder({ enabled: false });
    // 許可を求めるのは、本人がオンにしたこのときだけ
    if (await requestPermission()) return setReminder({ enabled: true });
    Alert.alert('通知がオフになっています', 'iPhoneの設定で SOKKETU の通知を許可すると、お知らせが届きます。', [
      { text: 'あとで', style: 'cancel' },
      { text: '設定を開く', onPress: () => Linking.openSettings() },
    ]);
  };

  const toggleDay = (d: number) =>
    setReminder({ weekdays: r.weekdays.includes(d) ? r.weekdays.filter((x) => x !== d) : [...r.weekdays, d] });

  const time = new Date();
  time.setHours(r.hour, r.minute, 0, 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.label}>迷う時間のお知らせ</Text>
            <Text style={styles.note}>
              「迷ったら SOKKETU」を自分で決めておく機能です。決めた曜日と時刻に「今日のランチ、3秒で決めませんか？」と届きます。
            </Text>
          </View>
          <Switch value={r.enabled} onValueChange={toggleReminder} trackColor={{ true: theme.text }} />
        </View>
        {r.enabled && (
          <>
            <View style={styles.days}>
              {WEEK_ORDER.map((d) => {
                const on = r.weekdays.includes(d);
                return (
                  <Pressable
                    key={d}
                    onPress={() => toggleDay(d)}
                    style={[styles.day, on && styles.dayOn]}
                    accessibilityLabel={`${WEEKDAY_LABELS[d]}曜日`}
                    accessibilityState={{ selected: on }}
                  >
                    <Text style={[styles.dayText, on && styles.dayTextOn]}>{WEEKDAY_LABELS[d]}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.label}>時刻</Text>
              <DateTimePicker
                value={time}
                mode="time"
                display="compact"
                minuteInterval={5}
                locale="ja-JP"
                onValueChange={(_, d) => setReminder({ hour: d.getHours(), minute: d.getMinutes() })}
              />
            </View>
            {r.weekdays.length === 0 && <Text style={styles.warn}>曜日を1つ以上選んでください。</Text>}
          </>
        )}
      </View>

      <View style={[styles.card, styles.gap]}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.label}>消音モード</Text>
            <Text style={styles.note}>オンにすると効果音を鳴らしません。振動と画面の演出はそのままです。</Text>
          </View>
          <Switch
            value={settings.muted}
            onValueChange={(muted) => updateSettings({ ...settings, muted })}
            trackColor={{ true: theme.text }}
          />
        </View>
      </View>
      <Text style={styles.footnote}>iPhone本体のマナーモード中も、効果音は鳴りません。</Text>

      <View style={styles.about}>
        <Text style={styles.appName}>SOKKETU</Text>
        <Text style={styles.version}>バージョン {Constants.expoConfig?.version ?? ''}</Text>
        <Text style={styles.produced}>ナッジラボのアプリ</Text>
        <Text style={styles.producedEn}>Produced by Nudge Lab.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 48 },
  card: { backgroundColor: theme.card, borderRadius: 16, borderWidth: 1, borderColor: theme.border, padding: 16 },
  gap: { marginTop: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1 },
  label: { fontSize: 17, fontWeight: '600', color: theme.text },
  note: { fontSize: 13, fontWeight: '400', color: theme.subText, marginTop: 4, lineHeight: 19 },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  day: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOn: { backgroundColor: theme.accent, borderColor: theme.accent },
  dayText: { fontSize: 15, fontWeight: '600', color: theme.subText },
  dayTextOn: { color: theme.accentText },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  warn: { fontSize: 13, color: theme.danger, marginTop: 8 },
  footnote: { fontSize: 13, color: theme.subText, marginTop: 10, marginHorizontal: 4 },
  about: { alignItems: 'center', marginTop: 48 },
  appName: { fontSize: 20, fontWeight: '800', color: theme.text, letterSpacing: 2 },
  version: { fontSize: 13, color: theme.subText, marginTop: 4 },
  produced: { fontSize: 13, color: theme.subText, marginTop: 12 },
  producedEn: { fontSize: 12, color: theme.subText, marginTop: 2 },
});
