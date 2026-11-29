import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MAX_OPTION_LENGTH, MAX_OPTIONS, MAX_SETS, MIN_OPTIONS } from '@/lib/constants';
import { assignToBoxes, BOX_LETTERS } from '@/lib/assign';
import { cleanOption } from '@/lib/split';
import { useStore } from '@/lib/store';
import { theme } from '@/lib/theme';

/** 入力・編集：① 候補の数 → ② 「Aは寿司、Bはパスタ」と話して箱に振り分け → 手直し → 名前（任意）→ 回す */
export default function Edit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { sets, saveSet, deleteSet, setDraft } = useStore();
  const editing = sets.find((s) => s.id === id);

  const [voice, setVoice] = useState('');
  /** 箱 A〜J の中身（空欄は ''）。箱の数＝候補の数 */
  const [boxes, setBoxes] = useState<string[]>(editing?.options ?? ['', '', '']);
  const [name, setName] = useState(editing?.name ?? '');
  const [hint, setHint] = useState<string | null>(null);

  /** ① 候補の数を選ぶ（減らすときは後ろの箱を消す） */
  const setCount = (n: number) =>
    setBoxes((prev) => (n >= prev.length ? [...prev, ...Array(n - prev.length).fill('')] : prev.slice(0, n)));

  /** ② 話した文を箱に振り分ける（F-01） */
  const assignFromVoice = () => {
    const r = assignToBoxes(voice, boxes);
    setBoxes(r.boxes);
    setVoice('');
    const filled = r.boxes.filter((b) => b.trim()).length;
    if (r.byMarker === 0 && filled <= 1)
      setHint('うまく分けられませんでした。「Aは寿司、Bはパスタ」のように、アルファベットのあとに「は」を付けて話してください。下の箱を直接直すこともできます。');
    else setHint(null);
  };

  const updateBox = (i: number, text: string) => setBoxes((prev) => prev.map((o, j) => (j === i ? text : o)));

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
        <Text style={styles.step}>① 候補はいくつ？</Text>
        <View style={styles.counts}>
          {Array.from({ length: MAX_OPTIONS - MIN_OPTIONS + 1 }, (_, k) => k + MIN_OPTIONS).map((n) => (
            <Pressable
              key={n}
              onPress={() => setCount(n)}
              style={[styles.count, boxes.length === n && styles.countOn]}
              accessibilityLabel={`候補${n}個`}
              accessibilityState={{ selected: boxes.length === n }}
            >
              <Text style={[styles.countText, boxes.length === n && styles.countTextOn]}>{n}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.step}>② 声でまとめて入れる</Text>
        <TextInput
          value={voice}
          onChangeText={setVoice}
          multiline
          placeholder={`ここをタップ → キーボードの🎤を押して\n「Aは寿司、Bはパスタ…」のように話す`}
          placeholderTextColor={theme.subText}
          style={styles.voiceInput}
        />
        <Text style={styles.note}>
          アルファベット（A〜{BOX_LETTERS[boxes.length - 1]}）のあとに「は」を付けて話すと、その箱に入ります。下の箱をタップして1つずつ話してもOKです。
        </Text>
        <Pressable
          onPress={assignFromVoice}
          disabled={!voice.trim()}
          style={({ pressed }) => [styles.secondary, !voice.trim() && styles.disabled, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryText}>箱に振り分ける</Text>
        </Pressable>
        {hint && (
          <View style={styles.hint}>
            <Text style={styles.hintText}>{hint}</Text>
          </View>
        )}

        <View style={styles.boxesGap} />
        {boxes.map((opt, i) => (
          <View key={i} style={styles.optionRow}>
            <Text style={styles.letter}>{BOX_LETTERS[i]}</Text>
            <TextInput
              value={opt}
              onChangeText={(t) => updateBox(i, t)}
              maxLength={MAX_OPTION_LENGTH}
              placeholder="まだ空です"
              placeholderTextColor={theme.subText}
              style={styles.optionInput}
              accessibilityLabel={`候補${BOX_LETTERS[i]}`}
            />
            {opt.length > 0 && (
              <Pressable onPress={() => updateBox(i, '')} hitSlop={10} accessibilityLabel={`${BOX_LETTERS[i]}を空にする`}>
                <Text style={styles.remove}>×</Text>
              </Pressable>
            )}
          </View>
        ))}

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
  boxesGap: { height: 16 },
  counts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  count: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: theme.border,
    backgroundColor: theme.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countOn: { borderColor: theme.accent, backgroundColor: theme.accent },
  countText: { fontSize: 18, fontWeight: '800', color: theme.text },
  countTextOn: { color: theme.accentText },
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
