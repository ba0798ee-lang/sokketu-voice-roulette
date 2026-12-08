import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { decidedFirst, sameOptions } from '@/lib/history';
import { useStore } from '@/lib/store';
import { font, theme } from '@/lib/theme';

/**
 * これまでの履歴（F-13）：保存したセットを上に、保存していない履歴をその下に並べる
 * タップすると同じ候補でルーレット画面へ
 */
export default function History() {
  const { sets, history, setDraft, removeHistory } = useStore();
  const unsaved = history.filter((h) => !sets.some((s) => sameOptions(s.options, h.options)));

  const openUnsaved = (options: string[]) => {
    setDraft(options);
    router.push('/spin');
  };

  /** 長押しで消すか聞く（保存していない履歴だけ。保存したセットは「編集」から消す） */
  const confirmRemove = (spunAt: string, options: string[]) =>
    Alert.alert('この履歴を消しますか？', options.join('、'), [
      { text: 'やめる', style: 'cancel' },
      { text: '消す', style: 'destructive', onPress: () => removeHistory(spunAt) },
    ]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {sets.length > 0 && (
        <>
          <Text style={styles.section}>保存したセット</Text>
          {sets.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => router.push({ pathname: '/spin', params: { id: s.id } })}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <Text style={styles.name}>{s.name}</Text>
              <OptionLine options={s.options} decided={s.lastResult?.option} />
            </Pressable>
          ))}
        </>
      )}

      <Text style={[styles.section, sets.length > 0 && styles.sectionGap]}>保存していない履歴</Text>
      {unsaved.length > 0 && <Text style={styles.tip}>長押しで消せます</Text>}
      {unsaved.length === 0 ? (
        <Text style={styles.empty}>まだありません。名前を付けずに回すと、ここに残ります。</Text>
      ) : (
        unsaved.map((h) => (
          <Pressable
            key={h.spunAt}
            onPress={() => openUnsaved(h.options)}
            onLongPress={() => confirmRemove(h.spunAt, h.options)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            accessibilityHint="この候補でルーレットを開きます。長押しで消せます"
          >
            <OptionLine options={h.options} decided={h.decided} />
          </Pressable>
        ))
      )}
      <View style={styles.bottom} />
    </ScrollView>
  );
}

/** 候補をオレンジで「XXX、XXX、XXX」と並べる。決まった候補は先頭に太字で */
function OptionLine({ options, decided }: { options: string[]; decided?: string }) {
  const list = decidedFirst(options, decided);
  const hasDecided = !!decided && options.includes(decided);
  return (
    <Text style={styles.options}>
      {list.map((o, i) => (
        <Text key={o} style={hasDecided && i === 0 ? styles.decided : undefined}>
          {i > 0 ? '、' : ''}
          {o}
        </Text>
      ))}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingTop: 12 },
  section: { fontSize: 13, fontFamily: font.bold, color: theme.subText, marginBottom: 4 },
  sectionGap: { marginTop: 32 },
  row: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.border },
  name: { fontSize: 15, fontFamily: font.bold, color: theme.text, marginBottom: 4 },
  options: { fontSize: 16, fontFamily: font.regular, color: theme.accent, lineHeight: 24 },
  // IPA Pゴシックは太字を持たないので、同じ色の影を少しずらして太く見せる
  decided: {
    fontFamily: font.heavy,
    textShadowColor: theme.accent,
    textShadowOffset: { width: 0.7, height: 0 },
    textShadowRadius: 0.1,
  },
  empty: { fontSize: 14, fontFamily: font.regular, color: theme.subText, marginTop: 8, lineHeight: 22 },
  tip: { fontSize: 12, fontFamily: font.regular, color: theme.subText },
  bottom: { height: 48 },
  pressed: { opacity: 0.6 },
});
