import { MAX_OPTIONS } from './constants.ts';
import { cleanOption, splitOptions } from './split.ts';

/** 箱の名前（A〜J）。候補は最大10個なので J まで */
export const BOX_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] as const;

/**
 * 音声入力で A〜J がどう文字になるかの読み方一覧
 * iPhone の日本語音声入力は「A」「エー」「えー」などばらつくので、まとめて受け付ける
 */
const ALIASES: Record<string, string[]> = {
  A: ['A', 'エー', 'エイ', 'えー', 'えい'],
  B: ['B', 'ビー', 'びー'],
  C: ['C', 'シー', 'しー'],
  D: ['D', 'ディー', 'デー', 'でぃー', 'でー'],
  E: ['E', 'イー', 'いー'],
  F: ['F', 'エフ', 'えふ'],
  G: ['G', 'ジー', 'じー'],
  H: ['H', 'エイチ', 'エッチ', 'えいち', 'えっち'],
  I: ['I', 'アイ', 'あい'],
  J: ['J', 'ジェー', 'ジェイ', 'じぇー', 'じぇい'],
};

const aliasToIndex = new Map<string, number>();
for (const [letter, list] of Object.entries(ALIASES)) {
  for (const a of list) aliasToIndex.set(a, BOX_LETTERS.indexOf(letter as (typeof BOX_LETTERS)[number]));
}
// 長い読み方から先に照合する（「エイチ」を「エイ」と読み違えないため）
const aliasPattern = [...aliasToIndex.keys()].sort((a, b) => b.length - a.length).join('|');
/** 目印＝「A」などの読み方のすぐ後に「は」（「Aは寿司」「エーはすし」「A：寿司」） */
const MARKER = new RegExp(`(${aliasPattern})\\s*[はわ:：]`, 'g');

export type AssignResult = {
  /** 箱ごとの中身（長さ＝箱の数。目印で増えた分も含む） */
  boxes: string[];
  /** 目印で振り分けられた数（0 なら目印なし→読点で順に入れた） */
  byMarker: number;
};

/**
 * 「Aは寿司、Bはパスタ」を箱 A・B に振り分ける
 * - boxes: 今の箱の中身（空欄は ''）。言われた箱だけ上書きし、ほかはそのまま
 * - 話した中に、今の箱より後ろの文字（例：箱3つで「Dは」）があれば箱を増やす（最大10）
 * - 目印が1つもなければ、読点・スペースで分けて空いている箱に順に入れる
 */
export function assignToBoxes(text: string, boxes: string[]): AssignResult {
  const normalized = text.normalize('NFKC').replace(/[a-j]/g, (c) => c.toUpperCase());
  const marks = [...normalized.matchAll(MARKER)];
  const next = [...boxes];

  if (marks.length === 0) {
    const pieces = splitOptions(normalized).options;
    let p = 0;
    for (let i = 0; i < MAX_OPTIONS && p < pieces.length; i++) {
      if (i >= next.length) next.push('');
      if (!next[i].trim()) next[i] = pieces[p++];
    }
    return { boxes: next, byMarker: 0 };
  }

  let count = 0;
  marks.forEach((m, k) => {
    const index = aliasToIndex.get(m[1]);
    if (index === undefined) return;
    const start = (m.index ?? 0) + m[0].length;
    const end = k + 1 < marks.length ? (marks[k + 1].index ?? normalized.length) : normalized.length;
    // 前後の読点・句点・スペースを落とす
    const value = cleanOption(normalized.slice(start, end).replace(/^[\s、。,.，．]+|[\s、。,.，．]+$/g, ''));
    if (!value) return;
    while (next.length <= index) next.push('');
    next[index] = value;
    count++;
  });
  return { boxes: next, byMarker: count };
}
