import { Link, router, Stack } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { MAX_SETS } from '@/lib/constants';
import { useStore } from '@/lib/store';
import { font, theme } from '@/lib/theme';

/** ホーム：即決した回数と履歴への入口、保存したセット（最近使った順）、「新しく作る」 */
export default function Home() {
  const { ready, sets, stats, history } = useStore();
  const hasHistory = history.length > 0 || sets.length > 0;

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/settings" style={styles.headerLink}>
              設定
            </Link>
          ),
        }}
      />
      {ready && (
        <FlatList
          data={sets}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <>
              {stats.decided > 0 ? (
                <Text style={styles.stats}>
                  これまでに<Text style={styles.statsNum}> {stats.decided} </Text>回 即決しました
                </Text>
              ) : (
                <View style={styles.empty}>
                  <Text style={styles.emptyTitle}>迷ったら、言って、回すだけ。</Text>
                  <Text style={styles.emptyBody}>「たこ焼きとから揚げとトマト」と話すと、{'\n'}そのままルーレットになります。</Text>
                </View>
              )}
              {hasHistory && (
                <Pressable onPress={() => router.push('/history')} hitSlop={8} style={styles.historyLink}>
                  <Text style={styles.historyText}>これまでの履歴</Text>
                </Pressable>
              )}
              {sets.length > 0 && (
                <Text style={styles.section}>
                  保存したセット　{sets.length}/{MAX_SETS}
                </Text>
              )}
            </>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/spin', params: { id: item.id } })}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              accessibilityHint="ルーレットを開きます"
            >
              <View style={styles.rowBody}>
                <Text style={styles.rowName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.rowOptions} numberOfLines={1}>
                  {item.options.join('、')}
                </Text>
                {item.lastResult && (
                  <Text style={styles.rowLast} numberOfLines={1}>
                    前回は {item.lastResult.option}
                  </Text>
                )}
              </View>
              <Pressable
                onPress={() => router.push({ pathname: '/edit', params: { id: item.id } })}
                hitSlop={10}
                style={styles.editButton}
              >
                <Text style={styles.editText}>編集</Text>
              </Pressable>
            </Pressable>
          )}
        />
      )}
      <View style={styles.footer}>
        <Pressable onPress={() => router.push('/edit')} style={({ pressed }) => [styles.newButton, pressed && styles.pressed]}>
          <Text style={styles.newText}>＋ 新しく作る</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerLink: { color: theme.text, fontSize: 16, fontFamily: font.bold },
  list: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 140 },
  stats: { fontSize: 17, fontFamily: font.bold, color: theme.text, marginTop: 8 },
  statsNum: { fontSize: 40, fontFamily: font.heavy, color: theme.accent },
  empty: { paddingTop: 32, paddingBottom: 8 },
  emptyTitle: { fontSize: 26, fontFamily: font.heavy, color: theme.text, lineHeight: 38 },
  emptyBody: { fontSize: 15, fontFamily: font.regular, color: theme.subText, marginTop: 12, lineHeight: 24 },
  historyLink: { alignSelf: 'flex-start', marginTop: 6, paddingVertical: 4 },
  historyText: { fontSize: 13, fontFamily: font.regular, color: theme.subText, textDecorationLine: 'underline' },
  section: { fontSize: 13, fontFamily: font.bold, color: theme.subText, marginTop: 32, marginBottom: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  rowBody: { flex: 1 },
  rowName: { fontSize: 19, fontFamily: font.bold, color: theme.text },
  rowOptions: { fontSize: 14, fontFamily: font.regular, color: theme.subText, marginTop: 4 },
  rowLast: { fontSize: 13, fontFamily: font.bold, color: theme.accent, marginTop: 4 },
  editButton: { paddingLeft: 12, paddingVertical: 6 },
  editText: { color: theme.subText, fontFamily: font.bold, fontSize: 14 },
  footer: { position: 'absolute', left: 20, right: 20, bottom: 36 },
  newButton: { backgroundColor: theme.text, borderRadius: 999, paddingVertical: 18, alignItems: 'center' },
  newText: { color: theme.background, fontSize: 18, fontFamily: font.heavy },
  pressed: { opacity: 0.7 },
});
