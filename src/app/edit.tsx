import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MAX_OPTION_LENGTH, MAX_OPTIONS, MAX_SETS, MIN_OPTIONS } from '@/lib/constants';
import { cleanOption, splitOptions } from '@/lib/split';
import { useStore } from '@/lib/store';
import { theme } from '@/lib/theme';

/** 入力・編集：候補を1つずつ（声でも文字でも）またはまとめて話して入れる → 名前（任意）→ 回す */
export default function Edit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { sets, saveSet, deleteSet, setDraft } = useStore();
  const editing = sets.find((s) => s.id === id);

  const [voice, setVoice] = useState('');
  /** 候補欄（空欄は ''）。最初は空欄2つ */
  const [boxes, setBoxes] = useState<string[]>(editing?.options ?? ['', '']);
  const [name, setName] = useState(editing?.name ?? '');
  const [hint, setHint] = useState<string | null>(null);

  /** まとめて話した文を候補に分けて、空欄から順に入れる（F-01） */
  const addFromVoice = () => {
    const r = splitOptions(voice, boxes);
    setBoxes(r.options);
    setVoice('');
    if (r.dropped > 0) setHint(`候補は${MAX_OPTIONS}個までです。${r.dropped}個は入りませんでした。`);
    else if (r.noSeparator)
      setHint('1つの候補として入れました。分けたいときは「たこ焼きとから揚げ」のように「と」でつないで話してください。');
    else setHint(null);
  };

  const updateBox = (i: number, text: string) => setBoxes((prev) => prev.map((o, j) => (j === i ? text : o)));
  /** 欄を消す（最低2つは残し、残すときは空にするだけ） */
  const removeBox = (i: number) =>
    setBoxes((prev) => (prev.length > MIN_OPTIONS ? prev.filter((_, j) => j !== i) : prev.map((o, j) => (j === i ? '' : o))));
  const addBox = () => setBoxes((prev) => (prev.length < MAX_OPTIONS ? [...prev, ''] : prev));

  /** 空と重複を除いた候補 */
  const cleaned = Array.from(new Set(boxes.map(cleanOption).filter(Boolean)));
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
        <Text style={styles.step}>
          ① 候補（{cleaned.length}/{MAX_OPTIONS}）
        </Text>
        <Text style={styles.note}>欄をタップして、キーボードの🎤で話すか文字で入れてください。</Text>
        <View style={styles.boxesGap} />
        {boxes.map((opt, i) => (
          <View key={i} style={styles.optionRow}>
            <Text style={styles.letter}>{i + 1}</Text>
            <TextInput
              value={opt}
              onChangeText={(t) => updateBox(i, t)}
              maxLength={MAX_OPTION_LENGTH}
              placeholder="タップして入力"
              placeholderTextColor={theme.subText}
              style={styles.optionInput}
              accessibilityLabel={`候補${i + 1}`}
            />
            {(opt.length > 0 || boxes.length > MIN_OPTIONS) && (
              <Pressable onPress={() => removeBox(i)} hitSlop={10} accessibilityLabel={`候補${i + 1}を消す`}>
                <Text style={styles.remove}>×</Text>
              </Pressable>
            )}
          </View>
        ))}
        {boxes.length < MAX_OPTIONS && (
          <Pressable onPress={addBox} style={styles.addRow}>
            <Text style={styles.addText}>＋ 候補を追加</Text>
          </Pressable>
        )}

        <Text style={styles.step}>🎤 まとめて話して入れる（べんり）</Text>
        <TextInput
          value={voice}
          onChangeText={setVoice}
          multiline
          placeholder={`ここをタップ → キーボードの🎤を押して\n「たこ焼きとから揚げとトマト」のように話す`}
          placeholderTextColor={theme.subText}
          style={styles.voiceInput}
        />
        <Pressable
          onPress={addFromVoice}
          disabled={!voice.trim()}
          style={({ pressed }) => [styles.secondary, !voice.trim() && styles.disabled, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryText}>候補に入れる</Text>
        </Pressable>
        {hint && (
          <View style={styles.hint}>
            <Text style={styles.hintText}>{hint}</Text>
          </View>
        )}

        <Text style={styles.step}>② 名前（保存するときだけ）</Text>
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
  boxesGap: { height: 16 },
  addRow: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: theme.accent,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addText: { color: theme.accent, fontWeight: '700', fontSize: 15 },
  letter: { width: 28, fontSize: 18, fontWeight: '900', color: theme.accent },
  remove: { fontSize: 22, color: theme.subText, paddingLeft: 12 },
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
