import Constants from 'expo-constants';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useStore } from '@/lib/store';
import { theme } from '@/lib/theme';

/** 設定：消音モード（F-07）とアプリ情報 */
export default function Settings() {
  const { settings, updateSettings } = useStore();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.label}>消音モード</Text>
            <Text style={styles.note}>オンにすると効果音を鳴らしません。振動と画面の演出はそのままです。</Text>
          </View>
          <Switch
            value={settings.muted}
            onValueChange={(muted) => updateSettings({ ...settings, muted })}
            trackColor={{ true: theme.accent }}
          />
        </View>
      </View>
      <Text style={styles.footnote}>iPhone本体のマナーモード中も、効果音は鳴りません。</Text>

      <View style={styles.about}>
        <Text style={styles.appName}>SOKKETU</Text>
        <Text style={styles.version}>バージョン {Constants.expoConfig?.version ?? ''}</Text>
        <Text style={styles.produced}>Produced by Nudge Lab.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: { backgroundColor: theme.card, borderRadius: 16, borderWidth: 1, borderColor: theme.border, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1 },
  label: { fontSize: 17, fontWeight: '700', color: theme.text },
  note: { fontSize: 13, color: theme.subText, marginTop: 4, lineHeight: 19 },
  footnote: { fontSize: 13, color: theme.subText, marginTop: 10, marginHorizontal: 4 },
  about: { alignItems: 'center', marginTop: 48 },
  appName: { fontSize: 20, fontWeight: '900', color: theme.text, letterSpacing: 2 },
  version: { fontSize: 13, color: theme.subText, marginTop: 4 },
  produced: { fontSize: 13, color: theme.subText, marginTop: 12 },
});
