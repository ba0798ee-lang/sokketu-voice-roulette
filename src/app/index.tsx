import { Link, router, Stack } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { MAX_SETS } from '@/lib/constants';
import { useStore } from '@/lib/store';
import { theme } from '@/lib/theme';

/** ホーム：保存したセットの一覧（最近使った順）＋「新しく作る」 */
export default function Home() {
  const { ready, sets, stats } = useStore();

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
              {stats.decided > 0 && (
                <View style={styles.stats}>
                  <Text style={styles.statsText}>
                    これまでに <Text style={styles.statsNum}>{stats.decided}</Text> 回 即決しました ✨
                  </Text>
                </View>
              )}
              {sets.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyEmoji}>🎤</Text>
                <Text style={styles.emptyTitle}>候補を声で言うだけで{'\n'}ルーレットができます</Text>
                <Text style={styles.emptyBody}>「ラーメン、カレー、うどん」のように話して、{'\n'}回せばすぐ決まります。</Text>
              </View>
            ) : (
              <Text style={styles.sectionTitle}>
                保存したセット（{sets.length}/{MAX_SETS}）
              </Text>
              )}
            </>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push({ pathname: '/spin', params: { id: item.id } })}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
              accessibilityHint="ルーレットを開きます"
            >
              <View style={styles.cardBody}>
                <Text style={styles.cardName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.cardOptions} numberOfLines={1}>
                  {item.options.join('・')}
                </Text>
                {item.lastResult && (
                  <Text style={styles.cardLast} numberOfLines={1}>
                    前回：{item.lastResult.option}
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
        <Pressable
          onPress={() => router.push('/edit')}
          style={({ pressed }) => [styles.newButton, pressed && styles.pressed]}
        >
          <Text style={styles.newText}>＋ 新しく作る</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerLink: { color: theme.accent, fontSize: 16, fontWeight: '600' },
  list: { padding: 16, paddingBottom: 120 },
  stats: { backgroundColor: theme.hintBg, borderRadius: 14, paddingVertical: 12, alignItems: 'center', marginBottom: 16 },
  statsText: { fontSize: 15, color: theme.hintText, fontWeight: '700' },
  statsNum: { fontSize: 22, fontWeight: '900', color: theme.accent },
  sectionTitle: { fontSize: 14, color: theme.subText, marginBottom: 8, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 16 },
  emptyEmoji: { fontSize: 56, marginBottom: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: theme.text, textAlign: 'center', lineHeight: 30 },
  emptyBody: { fontSize: 15, color: theme.subText, textAlign: 'center', marginTop: 12, lineHeight: 22 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardBody: { flex: 1 },
  cardName: { fontSize: 18, fontWeight: '800', color: theme.text },
  cardOptions: { fontSize: 14, color: theme.subText, marginTop: 4 },
  cardLast: { fontSize: 13, color: theme.accent, marginTop: 4, fontWeight: '700' },
  editButton: { paddingHorizontal: 12, paddingVertical: 6 },
  editText: { color: theme.accent, fontWeight: '700', fontSize: 15 },
  footer: { position: 'absolute', left: 16, right: 16, bottom: 36 },
  newButton: { backgroundColor: theme.accent, borderRadius: 18, paddingVertical: 18, alignItems: 'center' },
  newText: { color: theme.accentText, fontSize: 18, fontWeight: '800' },
  pressed: { opacity: 0.7 },
});
