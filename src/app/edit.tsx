import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MAX_OPTION_LENGTH, MAX_OPTIONS, MAX_SETS, MIN_OPTIONS } from '@/lib/constants';
import { cleanOption, mergeWithPrevious, splitAt, splitOptions } from '@/lib/split';
import { useStore } from '@/lib/store';
import { theme } from '@/lib/theme';

/** 入力・編集：声で候補を入れる → 手直し → 名前（任意）→ 回す */
export default function Edit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { sets, saveSet, deleteSet, setDraft } = useStore();
  const editing = sets.find((s) => s.id === id);

  const [voice, setVoice] = useState('');
  const [options, setOptions] = useState<string[]>(editing?.options ?? []);
  const [name, setName] = useState(editing?.name ?? '');
  const [hint, setHint] = useState<string | null>(null);

  /** 話した文を候補に分ける（F-01） */
  const addFromVoice = () => {
    const r = splitOptions(voice, options.map(cleanOption).filter(Boolean));
    setOptions(r.options);
    setVoice('');
    if (r.dropped > 0) setHint(`候補は${MAX_OPTIONS}個までです。${r.dropped}個は入りませんでした。`);
    else if (r.noSeparator)
      setHint('区切りが見つかりませんでした。話すときに少し間を空けるか「、」を入れてください。下で直すこともできます。');
    else setHint(null);
  };

  const updateOption = (i: number, text: string) => setOptions((prev) => prev.map((o, j) => (j === i ? text : o)));
  const removeOption = (i: number) => setOptions((prev) => prev.filter((_, j) => j !== i));
  const mergeWithPrev = (i: number) => setOptions((prev) => mergeWithPrevious(prev, i));
  const splitRow = (i: number) => setOptions((prev) => splitAt(prev, i));
  const addEmpty = () => setOptions((prev) => (prev.length < MAX_OPTIONS ? [...prev, ''] : prev));

  /** 空と重複を除いた候補 */
  const cleaned = Array.from(new Set(options.map(cleanOption).filter(Boolean)));
  const canSpin = cleaned.length >= MIN_OPTIONS;

  const spin = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      // 名前なし＝保存しないで回すだけ
      setDraft(cleaned);
      router.push('/spin');
      return;
    }
    const saved = await saveSet({ id: editing?.id, name: trimmedName, options: cleaned });
    if (!saved) {
      Alert.alert('保存できません', `保存できるのは${MAX_SETS}セットまでです。ホームで使わないセットを消してください。`, [
        { text: '保存しないで回す', onPress: () => (setDraft(cleaned), router.push('/spin')) },
        { text: 'やめる', style: 'cancel' },
      ]);
      return;
    }
    router.replace({ pathname: '/spin', params: { id: saved.id } });
  };

  const confirmDelete = () => {
    if (!editing) return;
    Alert.alert(`「${editing.name}」を削除しますか？`, undefined, [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          await deleteSet(editing.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: editing ? 'セットを編集' : '候補を入れる' }} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <Text style={styles.step}>① 候補を声で入れる</Text>
        <TextInput
          value={voice}
          onChangeText={setVoice}
          multiline
          placeholder={'ここをタップ → キーボードの🎤を押して\n「ラーメン、カレー、うどん」のように話す'}
          placeholderTextColor={theme.subText}
          style={styles.voiceInput}
        />
        <Text style={styles.note}>
          候補の間で「てん」と言うと「、」が入って確実に分かれます。手で打ってもOKです。
        </Text>
        <Pressable
          onPress={addFromVoice}
          disabled={!voice.trim()}
          style={({ pressed }) => [styles.secondary, !voice.trim() && styles.disabled, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryText}>候補にする</Text>
        </Pressable>
        {hint && (
          <View style={styles.hint}>
            <Text style={styles.hintText}>{hint}</Text>
          </View>
        )}

        <Text style={styles.step}>
          ② 候補（{cleaned.length}/{MAX_OPTIONS}）
        </Text>
        {options.length === 0 && <Text style={styles.note}>まだありません。①で話すか、下の「＋」で追加してください。</Text>}
        {options.length > 1 && (
          <Text style={styles.note}>分かれすぎたら「↑」で前とくっつけ、くっつきすぎたら「、」を入れると分かれます。</Text>
        )}
        {options.map((opt, i) => (
          <View key={i} style={styles.optionRow}>
            <TextInput
              value={opt}
              onChangeText={(t) => updateOption(i, t)}
              onEndEditing={() => splitRow(i)}
              maxLength={MAX_OPTION_LENGTH * 3}
              placeholder="候補"
              placeholderTextColor={theme.subText}
              style={styles.optionInput}
            />
            {i > 0 && (
              <Pressable onPress={() => mergeWithPrev(i)} hitSlop={8} accessibilityLabel={`${opt}を前の候補とくっつける`}>
                <Text style={styles.merge}>↑</Text>
              </Pressable>
            )}
            <Pressable onPress={() => removeOption(i)} hitSlop={10} accessibilityLabel={`${opt}を消す`}>
              <Text style={styles.remove}>×</Text>
            </Pressable>
          </View>
        ))}
        {options.length < MAX_OPTIONS && (
          <Pressable onPress={addEmpty} style={styles.addRow}>
            <Text style={styles.addText}>＋ 1つ追加</Text>
          </Pressable>
        )}

        <Text style={styles.step}>③ 名前（保存するときだけ）</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          maxLength={20}
          placeholder="例: 平日ランチ（空なら保存しないで回す）"
          placeholderTextColor={theme.subText}
          style={styles.nameInput}
        />

        {editing && (
          <Pressable onPress={confirmDelete} style={styles.deleteButton}>
            <Text style={styles.deleteText}>このセットを削除</Text>
          </Pressable>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={spin}
          disabled={!canSpin}
          style={({ pressed }) => [styles.primary, !canSpin && styles.disabled, pressed && styles.pressed]}
        >
          <Text style={styles.primaryText}>
            {canSpin ? (name.trim() ? '保存して回す' : '回す') : `候補を${MIN_OPTIONS}つ以上入れてください`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 140 },
  step: { fontSize: 16, fontWeight: '800', color: theme.text, marginTop: 20, marginBottom: 8 },
  voiceInput: {
    minHeight: 96,
    backgroundColor: theme.card,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: theme.accent,
    padding: 14,
    fontSize: 17,
    color: theme.text,
    textAlignVertical: 'top',
  },
  note: { fontSize: 13, color: theme.subText, marginTop: 6, lineHeight: 19 },
  secondary: {
    marginTop: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: theme.accent,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: theme.card,
  },
  secondaryText: { color: theme.accent, fontSize: 16, fontWeight: '800' },
  hint: { marginTop: 10, backgroundColor: theme.hintBg, borderRadius: 12, padding: 12 },
  hintText: { color: theme.hintText, fontSize: 14, lineHeight: 20 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  optionInput: { flex: 1, fontSize: 17, paddingVertical: 12, color: theme.text },
  merge: { fontSize: 20, color: theme.accent, paddingLeft: 12, fontWeight: '800' },
  remove: { fontSize: 22, color: theme.subText, paddingLeft: 12 },
  addRow: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: theme.accent,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addText: { color: theme.accent, fontWeight: '700', fontSize: 15 },
  nameInput: {
    backgroundColor: theme.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    fontSize: 17,
    color: theme.text,
  },
  deleteButton: { marginTop: 32, alignItems: 'center', padding: 12 },
  deleteText: { color: theme.danger, fontSize: 15, fontWeight: '700' },
  footer: { position: 'absolute', left: 16, right: 16, bottom: 36 },
  primary: { backgroundColor: theme.accent, borderRadius: 18, paddingVertical: 18, alignItems: 'center' },
  primaryText: { color: theme.accentText, fontSize: 18, fontWeight: '800' },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
});
