import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MAX_OPTION_LENGTH, MAX_OPTIONS, MAX_SETS, MIN_OPTIONS } from '@/lib/constants';
import { cleanOption, splitOptions } from '@/lib/split';
import { useStore } from '@/lib/store';
import { font, theme } from '@/lib/theme';

/** 入力・編集：上で声でまとめて入れる → 下の欄で手で入れる・直す → 名前（任意）→ 回す */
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
        {/* 声でまとめて入れる（いちばん上） */}
        <View style={styles.voiceBox}>
          <Text style={styles.voiceTitle}>🎤 話して入れる</Text>
          <TextInput
            value={voice}
            onChangeText={setVoice}
            multiline
            placeholder={'ここをタップして、キーボードのマイクで\n「たこ焼きとから揚げとトマト」'}
            placeholderTextColor={theme.subText}
            style={styles.voiceInput}
            accessibilityLabel="話して入れる"
          />
          <Pressable
            onPress={addFromVoice}
            disabled={!voice.trim()}
            style={({ pressed }) => [styles.voiceButton, !voice.trim() && styles.disabled, pressed && styles.pressed]}
          >
            <Text style={styles.voiceButtonText}>候補に入れる</Text>
          </Pressable>
          {hint && <Text style={styles.hint}>{hint}</Text>}
        </View>

        {/* 手で入れる・直す */}
        <View style={styles.listHead}>
          <Text style={styles.section}>候補</Text>
          <Text style={styles.count}>
            {cleaned.length}/{MAX_OPTIONS}
          </Text>
        </View>
        {boxes.map((opt, i) => (
          <View key={i} style={styles.optionRow}>
            <TextInput
              value={opt}
              onChangeText={(t) => updateBox(i, t)}
              maxLength={MAX_OPTION_LENGTH}
              placeholder="手で入れる"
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
          <Pressable onPress={addBox} style={styles.addRow} hitSlop={6}>
            <Text style={styles.addText}>＋ 欄を足す</Text>
          </Pressable>
        )}

        <Text style={[styles.section, styles.nameHead]}>名前を付けて保存</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          maxLength={20}
          placeholder="平日ランチ など（空なら保存しない）"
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
  voiceBox: { backgroundColor: theme.text, borderRadius: 24, padding: 18 },
  voiceTitle: { fontSize: 17, fontFamily: font.bold, color: theme.background, marginBottom: 10 },
  voiceInput: {
    minHeight: 92,
    backgroundColor: theme.card,
    borderRadius: 14,
    padding: 14,
    fontSize: 17,
    fontFamily: font.regular,
    color: theme.text,
    textAlignVertical: 'top',
  },
  voiceButton: {
    marginTop: 10,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: theme.background,
  },
  voiceButtonText: { color: theme.text, fontSize: 16, fontFamily: font.bold },
  hint: { marginTop: 10, color: theme.hintBg, fontSize: 13, fontFamily: font.regular, lineHeight: 20 },
  listHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 28, marginBottom: 8 },
  section: { fontSize: 15, fontFamily: font.bold, color: theme.text },
  count: { fontSize: 14, fontFamily: font.regular, color: theme.subText },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  optionInput: { flex: 1, fontSize: 18, fontFamily: font.regular, paddingVertical: 14, color: theme.text },
  remove: { fontSize: 22, color: theme.subText, paddingLeft: 12 },
  addRow: { paddingVertical: 14 },
  addText: { color: theme.accent, fontFamily: font.bold, fontSize: 15 },
  nameHead: { marginTop: 28, marginBottom: 8 },
  nameInput: {
    backgroundColor: theme.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    fontSize: 16,
    fontFamily: font.regular,
    color: theme.text,
  },
  deleteButton: { marginTop: 32, alignItems: 'center', padding: 12 },
  deleteText: { color: theme.danger, fontSize: 15, fontFamily: font.bold },
  footer: { position: 'absolute', left: 16, right: 16, bottom: 36 },
  primary: { backgroundColor: theme.accent, borderRadius: 999, paddingVertical: 18, alignItems: 'center' },
  primaryText: { color: theme.accentText, fontSize: 18, fontFamily: font.heavy },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
});
