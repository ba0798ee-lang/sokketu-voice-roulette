import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { sameOptions } from '@/lib/history';
import { useStore } from '@/lib/store';
import { font, theme } from '@/lib/theme';

/**
 * これまでの履歴（F-13）：保存したセットを上に、保存していない履歴をその下に並べる
 * タップすると同じ候補でルーレット画面へ
 */
export default function History() {
  const { sets, history, setDraft } = useStore();
  const unsaved = history.filter((h) => !sets.some((s) => sameOptions(s.options, h.options)));

  const openUnsaved = (options: string[]) => {
    setDraft(options);
    router.push('/spin');
  };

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
              <Text style={styles.options}>{s.options.join('、')}</Text>
            </Pressable>
          ))}
        </>
      )}

      <Text style={[styles.section, sets.length > 0 && styles.sectionGap]}>保存していない履歴</Text>
      {unsaved.length === 0 ? (
        <Text style={styles.empty}>まだありません。名前を付けずに回すと、ここに残ります。</Text>
      ) : (
        unsaved.map((h) => (
          <Pressable
            key={h.spunAt}
            onPress={() => openUnsaved(h.options)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            accessibilityHint="この候補でルーレットを開きます"
          >
            <Text style={styles.options}>{h.options.join('、')}</Text>
          </Pressable>
        ))
      )}
      <View style={styles.bottom} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingTop: 12 },
  section: { fontSize: 13, fontFamily: font.bold, color: theme.subText, marginBottom: 4 },
  sectionGap: { marginTop: 32 },
  row: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.border },
  name: { fontSize: 15, fontFamily: font.bold, color: theme.text, marginBottom: 4 },
  options: { fontSize: 16, fontFamily: font.bold, color: theme.accent, lineHeight: 24 },
  empty: { fontSize: 14, fontFamily: font.regular, color: theme.subText, marginTop: 8, lineHeight: 22 },
  bottom: { height: 48 },
  pressed: { opacity: 0.6 },
});
